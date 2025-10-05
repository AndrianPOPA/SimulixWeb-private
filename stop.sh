#!/bin/bash

echo "=== Opresc SimuliX Server ==="

# Oprește toate containerele
docker-compose down

echo "✅ SimuliX Server oprit!"

# Afișează statusul
echo ""
echo "Status final:"
docker-compose ps