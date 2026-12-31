# the LMS with our own small app in it: docker build --build-arg FROM=class-lms:v16.9.0 -t class-lms-speak lms
ARG FROM
FROM ${FROM}
COPY --chown=frappe:0 speak_class /home/frappe/frappe-bench/apps/speak_class
RUN env/bin/python -m pip install --quiet --no-cache-dir -e apps/speak_class 2>/dev/null || uv pip install --quiet --python env/bin/python -e apps/speak_class
