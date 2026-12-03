"""Exact cosine ranking for a bounded matrix of illustrative meal vectors."""
import json
import time
from http.server import BaseHTTPRequestHandler

import faiss
import numpy as np


def rank(rows, target):
    matrix = np.asarray(rows, dtype=np.float32)
    query = np.asarray([target], dtype=np.float32)
    if matrix.ndim != 2 or not 1 <= len(matrix) <= 512 or matrix.shape[1] != 4 or query.shape != (1, 4):
        raise ValueError("Expected up to 512 four-component vectors.")
    for values in (matrix, query):
        if not np.isfinite(values).all() or (values < 0).any() or (values > 1000).any() or (values.sum(axis=1) <= 0).any():
            raise ValueError("Invalid nutrient vector.")
        faiss.normalize_L2(values)
    index = faiss.IndexFlatIP(4)
    index.add(matrix)
    start = time.perf_counter_ns()
    _, indices = index.search(query, len(matrix))
    elapsed = (time.perf_counter_ns() - start) / 1e6
    return {"order": indices[0].tolist(), "searchMs": elapsed, "engine": "FAISS IndexFlatIP"}


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= 64000:
                raise ValueError("Invalid request size.")
            body = json.loads(self.rfile.read(length))
            result = rank(body["rows"], body["target"])
            status = 200
        except (ValueError, KeyError, TypeError, OverflowError):
            status, result = 400, {"error": "Invalid nutrient vectors."}
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(result).encode())
