"""Tests for the notes API."""


def make_note(client, **overrides):
    data = {"title": "Lecture 1", "course": "CIIC 4020", "transcript": "Today we cover stacks."}
    data.update(overrides)
    response = client.post("/api/notes", json=data)
    assert response.status_code == 201
    return response.json()


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_create_and_get_note(client):
    note = make_note(client)
    assert note["id"] > 0
    assert note["summary"] is None

    response = client.get(f"/api/notes/{note['id']}")
    assert response.status_code == 200
    assert response.json()["title"] == "Lecture 1"


def test_create_note_requires_title(client):
    response = client.post("/api/notes", json={"title": ""})
    assert response.status_code == 422


def test_list_notes_filtered_by_course(client):
    make_note(client, course="CIIC 4020")
    make_note(client, course="INEL 4206")
    notes = client.get("/api/notes", params={"course": "INEL 4206"}).json()
    assert len(notes) == 1
    assert notes[0]["course"] == "INEL 4206"


def test_update_note_changes_only_sent_fields(client):
    note = make_note(client)
    response = client.patch(f"/api/notes/{note['id']}", json={"title": "Stacks and Queues"})
    assert response.status_code == 200
    updated = response.json()
    assert updated["title"] == "Stacks and Queues"
    assert updated["transcript"] == "Today we cover stacks."


def test_delete_note(client):
    note = make_note(client)
    assert client.delete(f"/api/notes/{note['id']}").status_code == 204
    assert client.get(f"/api/notes/{note['id']}").status_code == 404


def test_missing_note_returns_404(client):
    assert client.get("/api/notes/999").status_code == 404
    assert client.patch("/api/notes/999", json={"title": "x"}).status_code == 404
    assert client.delete("/api/notes/999").status_code == 404


def test_search_notes(client):
    """Your task: make this pass by finishing the TODO in app/routers/notes.py."""
    make_note(client, title="Binary Trees", transcript="Traversal orders.")
    make_note(client, title="Graphs", transcript="We discussed BFS and DFS.")
    make_note(client, title="Sorting", transcript="Merge sort is stable.")

    by_title = client.get("/api/notes", params={"q": "binary"}).json()
    assert [n["title"] for n in by_title] == ["Binary Trees"]

    by_transcript = client.get("/api/notes", params={"q": "bfs"}).json()
    assert [n["title"] for n in by_transcript] == ["Graphs"]
