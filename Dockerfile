# Folosim Python 3.11 slim pentru mărime redusă
FROM python:3.11-slim

# Setăm directorul de lucru
WORKDIR /app

# Instalăm dependențele de sistem necesare
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    make \
    && rm -rf /var/lib/apt/lists/*

# Copiem requirements.txt și instalăm dependențele Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiem codul aplicației
COPY . .

# Cream directoarele necesare
RUN mkdir -p /app/outputs /app/logs /app/static

# Copiem fișierele statice (HTML, CSS, JS)
COPY static/ /app/static/

# Expunem portul 5000
EXPOSE 5000

# Setăm variabilele de mediu
ENV FLASK_APP=main.py
ENV FLASK_ENV=production
ENV PYTHONPATH=/app

# Comandă pentru pornirea aplicației cu Gunicorn pentru producție
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "main:app"]