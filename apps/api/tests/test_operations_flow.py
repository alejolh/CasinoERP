import os
import sys
import unittest
from pathlib import Path

os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app.domains.auth.security import decode_access_token
from app.domains.auth.service import authenticate
from app.domains.operations import service as ops
from app.domains.operations.models import Shift
from app.domains.operations.schemas import (
    CloseShiftRequest,
    CreatePromoterRequest,
    DeliverBaseRequest,
    RegisterAwardRequest,
    RegisterBonusRequest,
    StartPromoterShiftRequest,
    ValePayload,
)
from app.infrastructure.database import get_db, reset_db_for_tests
from app.shared.schemas import LoginRequest


class AuthTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        reset_db_for_tests()

    def test_login_returns_token_for_valid_credentials(self) -> None:
        with next(get_db()) as db:
            response = authenticate(LoginRequest(username="admin", password="admin12345"), db=db)
            self.assertEqual(response.token_type, "bearer")
            self.assertTrue(response.access_token)
            self.assertEqual(response.role, "admin")

    def test_decoded_token_contains_role(self) -> None:
        with next(get_db()) as db:
            response = authenticate(LoginRequest(username="cashier", password="cashier123"), db=db)
            payload = decode_access_token(response.access_token)
            self.assertEqual(payload["role"], "cashier")

    def test_invalid_credentials_are_rejected(self) -> None:
        with next(get_db()) as db:
            with self.assertRaises(ValueError):
                authenticate(LoginRequest(username="unknown", password="wrong"), db=db)


class OperationsFlowTests(unittest.TestCase):
    def setUp(self) -> None:
        reset_db_for_tests()

    def test_cashier_shift_records_start_time_when_created(self) -> None:
        with next(get_db()) as db:
            cashier = ops.get_actor(db, "cashier")
            ops.get_cashier_state(db, cashier)

            shift = (
                db.query(Shift)
                .filter(Shift.user_id == cashier.id, Shift.role == "cashier")
                .one()
            )

            self.assertIsNotNone(shift.started_at)

    def test_base_award_close_keeps_cash_consistent(self) -> None:
        with next(get_db()) as db:
            cashier = ops.get_actor(db, "cashier")

            state = ops.get_cashier_state(db, cashier)
            opening = state["cashBalance"]
            self.assertEqual(opening, 500000)

            created = ops.create_promoter(
                db,
                cashier,
                CreatePromoterRequest(name="Promotor Test", username="promotest", password="promoter123"),
            )
            shift_id = created["id"]
            from app.domains.users.repository import UserRepository

            promotest = UserRepository(db).get_by_username("promotest")
            assert promotest is not None
            ops.start_promoter_shift(
                db,
                promotest,
                StartPromoterShiftRequest(schedule_label="08:00-16:00"),
            )

            state = ops.deliver_base(
                db,
                cashier,
                DeliverBaseRequest(promoter_shift_id=shift_id, amount=100000, signature="sig"),
            )
            self.assertEqual(state["cashBalance"], opening - 100000)

            state = ops.register_bonus(db, cashier, RegisterBonusRequest(amount=5000, description="bono"))
            self.assertEqual(state["cashBalance"], opening - 100000 - 5000)

            # Promotor registra premio y cierra
            ops.register_award(db, promotest, RegisterAwardRequest(machine=1, amount=25000))
            closed = ops.close_shift(
                db,
                promotest,
                CloseShiftRequest(
                    delivered_amount=75000,
                    difference=0,
                    closing_signature="data:image/png;base64,test",
                ),
            )
            self.assertEqual(closed["promoter"]["status"], "closed")
            self.assertIsNotNone(closed["promoter"]["closing"])

            turnos = ops.list_turnos(db)
            self.assertGreaterEqual(len(turnos), 1)
            audit = ops.list_audit_events(db)
            self.assertGreater(len(audit), 0)

    def test_close_recalculates_difference_and_persists_signatures(self) -> None:
        with next(get_db()) as db:
            cashier = ops.get_actor(db, "cashier")
            created = ops.create_promoter(
                db,
                cashier,
                CreatePromoterRequest(
                    name="Promotor Cuadre",
                    username="promotorcuadre",
                    password="promoter123",
                ),
            )
            from app.domains.users.repository import UserRepository

            promoter = UserRepository(db).get_by_username("promotorcuadre")
            assert promoter is not None
            ops.start_promoter_shift(
                db,
                promoter,
                StartPromoterShiftRequest(schedule_label="08:30-16:00"),
            )
            ops.deliver_base(
                db,
                cashier,
                DeliverBaseRequest(
                    promoter_shift_id=created["id"],
                    amount=100000,
                    signature="base",
                ),
            )

            ops.register_award(
                db, promoter, RegisterAwardRequest(machine=3, amount=25000)
            )
            closed = ops.close_shift(
                db,
                promoter,
                CloseShiftRequest(
                    delivered_amount=70000,
                    difference=0,
                    closing_signature="data:image/png;base64,closing",
                    vale=ValePayload(
                        type="SOBRANTE",
                        value=1,
                        observations="Diferencia de prueba",
                        signature="data:image/png;base64,vale",
                    ),
                ),
            )

            closing = closed["promoter"]["closing"]
            self.assertEqual(closing["difference"], 5000)
            self.assertEqual(closing["vale"]["type"], "FALTANTE")
            self.assertEqual(closing["vale"]["value"], 5000)
            self.assertEqual(
                closing["vale"]["closingSignature"],
                "data:image/png;base64,closing",
            )

    def test_puchitos_are_rounded_and_accumulated_per_award(self) -> None:
        with next(get_db()) as db:
            cashier = ops.get_actor(db, "cashier")
            created = ops.create_promoter(
                db,
                cashier,
                CreatePromoterRequest(
                    name="Promotor Monedas",
                    username="promotormonedas",
                    password="promoter123",
                ),
            )
            from app.domains.users.repository import UserRepository

            promoter = UserRepository(db).get_by_username("promotormonedas")
            assert promoter is not None
            ops.start_promoter_shift(
                db,
                promoter,
                StartPromoterShiftRequest(schedule_label="Fuera de horario"),
            )
            ops.deliver_base(
                db,
                cashier,
                DeliverBaseRequest(
                    promoter_shift_id=created["id"],
                    amount=100000,
                    signature="base",
                ),
            )
            state = ops.register_award(
                db, promoter, RegisterAwardRequest(machine=1, amount=20200)
            )
            state = ops.register_award(
                db, promoter, RegisterAwardRequest(machine=2, amount=40090)
            )
            awards = state["promoter"]["awards"]
            self.assertEqual([award["paidAmount"] for award in awards], [20000, 40000])
            self.assertEqual([award["retainedAmount"] for award in awards], [200, 90])

            closed = ops.close_shift(
                db,
                promoter,
                CloseShiftRequest(
                    delivered_amount=39710,
                    difference=0,
                    closing_signature="signature",
                ),
            )
            self.assertEqual(closed["promoter"]["closing"]["expectedAmount"], 39710)
            self.assertEqual(closed["promoter"]["status"], "closed")

    def test_promoter_state_does_not_start_a_turn_implicitly(self) -> None:
        with next(get_db()) as db:
            promoter = ops.get_actor(db, "promoter")
            state = ops.get_my_promoter_state(db, promoter)
            self.assertEqual(state["promoter"]["status"], "not_started")
            self.assertEqual(state["promoter"]["startedAt"], "")

    def test_start_retry_is_idempotent_and_closed_turn_waits_for_explicit_restart(
        self,
    ) -> None:
        with next(get_db()) as db:
            cashier = ops.get_actor(db, "cashier")
            created = ops.create_promoter(
                db,
                cashier,
                CreatePromoterRequest(
                    name="Promotor Reintento",
                    username="promotorreintento",
                    password="promoter123",
                ),
            )
            from app.domains.users.repository import UserRepository

            promoter = UserRepository(db).get_by_username("promotorreintento")
            assert promoter is not None
            start_request = StartPromoterShiftRequest(schedule_label="08:00-16:00")
            first_start = ops.start_promoter_shift(db, promoter, start_request)
            retried_start = ops.start_promoter_shift(db, promoter, start_request)

            self.assertEqual(retried_start["promoter"]["id"], created["id"])
            self.assertEqual(retried_start["promoter"]["status"], "open")
            self.assertEqual(
                db.query(Shift)
                .filter(Shift.user_id == promoter.id, Shift.status == "open")
                .count(),
                1,
            )

            closed = ops.close_shift(
                db,
                promoter,
                CloseShiftRequest(
                    delivered_amount=0,
                    difference=0,
                    closing_signature="signature",
                ),
            )
            self.assertEqual(closed["promoter"]["status"], "closed")
            self.assertEqual(
                ops.get_my_promoter_state(db, promoter)["promoter"]["status"],
                "closed",
            )

            restarted = ops.start_promoter_shift(
                db, promoter, StartPromoterShiftRequest(schedule_label="16:00-23:00")
            )
            self.assertNotEqual(
                restarted["promoter"]["id"], first_start["promoter"]["id"]
            )
            self.assertEqual(restarted["promoter"]["status"], "open")


if __name__ == "__main__":
    unittest.main()
