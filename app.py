"""Flask entry point for Vercel and local development."""
import logging

from backend.main import app


if __name__ == "__main__":
    # OAuth callback query strings contain short-lived authorization codes.
    logging.getLogger("werkzeug").setLevel(logging.WARNING)
    app.run()
