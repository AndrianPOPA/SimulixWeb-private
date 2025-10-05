#!/bin/bash

echo "=== Pornesc SimuliX Server ==="

# Verifică dacă Docker este instalat și activ
if ! command -v docker &> /dev/null; then
    echo "❌ Docker nu este instalat! Rulează ./setup.sh mai întâi."
    exit 1
fi

if ! docker info &> /dev/null; then
    echo "❌ Docker nu este pornit sau utilizatorul nu are permisiuni."
    echo "Încearcă: sudo systemctl start docker"
    exit 1
fi

# Oprește containerele existente
echo "Opresc containerele existente..."
docker-compose down 2>/dev/null

# Construiește și pornește containerele
echo "Construiesc și pornesc containerele..."
docker-compose up --build -d

# Verifică statusul
echo "Verificarea statusului..."
sleep 3
docker-compose ps

# Afișează informații de conectare
LOCAL_IP=$(hostname -I | awk '{print $1}')
echo ""
echo "✅ SimuliX Server este activ!"
echo ""
echo "🌐 Accesează serverul la:"
echo "   - Local: http://localhost"
echo "   - Rețea: http://${LOCAL_IP}"
echo "   - API:   http://${LOCAL_IP}/run-code"
echo ""
echo "📋 Comenzi utile:"
echo "   - Logs:      docker-compose logs -f"
echo "   - Stop:      ./stop.sh"
echo "   - Status:    docker-compose ps"
echo ""

# Urmărește log-urile
echo "Urmăresc log-urile (Ctrl+C pentru a ieși)..."
docker-compose logs -f