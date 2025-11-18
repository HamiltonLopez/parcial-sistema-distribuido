# autoscaler/webhook_receiver.py
from flask import Flask, request
import subprocess
import json

app = Flask(__name__)

SERVICE_NAME = "package_app"  # Nombre del servicio en Docker Swarm

@app.route("/scale", methods=["POST"])
def scale():
    payload = request.get_json()
    print("Received webhook:", json.dumps(payload, indent=2))

    # Lógica de escalado simple: si alert = HighCPUForContainer -> escalar
    alerts = payload.get("alerts", [])
    for a in alerts:
        if a.get("labels", {}).get("alertname") == "HighCPUForContainer":
            try:
                # Ejemplo simple: aumentar a 4 réplicas
                result = subprocess.run(
                    ["docker", "service", "scale", f"{SERVICE_NAME}=4"],
                    check=True,
                    capture_output=True,
                    text=True
                )
                print("Scaling command output:", result.stdout)
                return "Scaling up triggered", 200
            except subprocess.CalledProcessError as e:
                print("Error scaling service:", e.stderr)
                return "Failed to scale service", 500

    return "No action", 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=6000)
