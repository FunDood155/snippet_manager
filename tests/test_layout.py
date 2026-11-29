"""Smoke checks for the packaged backend and root deployment entry point."""
import unittest
from pathlib import Path

from app import app
from backend.main import app as backend_app, create_app


class LayoutTests(unittest.TestCase):
    def test_root_entry_point_exports_backend_application(self):
        self.assertIs(app, backend_app)
        self.assertIn("/login", {rule.rule for rule in app.url_map.iter_rules()})

    def test_template_and_static_paths_resolve_from_repository_root(self):
        root = Path(__file__).resolve().parents[1]
        candidate = create_app({"TESTING": True})
        self.assertEqual(Path(candidate.template_folder), root / "templates")
        self.assertEqual(Path(candidate.static_folder), root / "static")
        self.assertIsNotNone(candidate.jinja_env.get_template("index.html"))
        with candidate.test_client() as client:
            response = client.get("/static/dashboard.css")
            self.assertEqual(response.status_code, 200)
            self.assertGreater(len(response.data), 0)
            response.close()
