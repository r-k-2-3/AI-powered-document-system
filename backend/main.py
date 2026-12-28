from fastapi import FastAPI
import uvicorn
from fastapi import Request, Response
import time
import os
from sarvamai import SarvamAI
import urllib.request
from config import settings


app = FastAPI(
    title = "doc_reader",
    description= ("reads docs and give ai summary-sarvam.ai"),
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# @app.get("/hello")
# def root(request : Request):
#     return {
#         "req_params" : request.path_params,
#         "req_query" : request.query_params
#     }

# @app.get(
#         "/",
#         summary="this is the main root",
#         tags=["root"]
# )
# def root(request : Request):
#     return {
#         "head" : request.headers,
#         "url": request.url,
#         "req_params" : request.path_params,
#         "req_query" : request.query_params
#     }


client = SarvamAI(
    api_subscription_key=settings.sarvam_api_key.get_secret_value()
)

with open("./sample-invoice.pdf", "rb") as f:
    job = client.doc_ai.parse(
        file=[("sample-invoice.pdf", f, "application/pdf")],
        language="hi-IN",
        output_format="md",
    )

print(job.job_id, job.status)  # status starts as "pending"

TERMINAL = {"completed", "partially_completed", "failed", "rejected"}

while True:
    st = client.doc_ai.get_status(job_id=job.job_id)
    print(f"status={st.status} pages={st.usage.pages_processed}/{st.usage.pages_total}")
    if st.status in TERMINAL:
        break
    time.sleep(5)

if st.status in ("completed", "partially_completed"):
    dl = client.doc_ai.get_download_url(job_id=job.job_id)
    urllib.request.urlretrieve(dl.url, "output.zip")
    print("saved output.zip")
else:
    print("job did not complete:", st.status)


