app_name = "speak_class"
app_title = "Speak Class"
app_publisher = "Speak Nigeria"
app_description = "Join the live class from Frappe LMS"
app_license = "MIT"
required_apps = ["lms"]
override_doctype_class = {"LMS Live Class": "speak_class.live.LiveClass"}
override_doctype_dashboards = {"User": "speak_class.dashboard.user"}
