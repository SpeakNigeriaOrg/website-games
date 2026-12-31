def user(data):
    """the student's record on the desk (User) leads to their answers"""
    data.setdefault("non_standard_fieldnames", {})["Class Answer"] = "student"
    data.setdefault("transactions", []).append({"label": "Live classes", "items": ["Class Answer"]})
    return data
