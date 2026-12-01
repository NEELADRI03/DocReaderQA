from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

FRONTEND = "http://localhost:5173"
ME = "/api/v1/auth/me"


def preflight(origin: str) -> dict[str, str]:
    return {
        "Origin": origin,
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "authorization",
    }


def test_preflight_from_the_frontend_is_allowed() -> None:
    # The browser sends this before any call that carries an Authorization header
    response = client.options(ME, headers=preflight(FRONTEND))

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == FRONTEND
    assert "authorization" in response.headers["access-control-allow-headers"].lower()


def test_preflight_from_another_origin_is_refused() -> None:
    response = client.options(ME, headers=preflight("https://evil.example"))

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_error_responses_carry_the_cors_header() -> None:
    # Without it, the browser hides the 401 from the app, which then can't redirect to login
    response = client.get(ME, headers={"Origin": FRONTEND})

    assert response.status_code == 401
    assert response.headers["access-control-allow-origin"] == FRONTEND
