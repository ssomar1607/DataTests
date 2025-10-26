#!/bin/bash

echo "🔧 Migrating database to add tags column..."

# Activate virtual environment
source venv/bin/activate

# Run migration
PYTHONPATH=/home/ssomar/DataTests:$PYTHONPATH python3 -m backend.migrations.add_tags

echo "✅ Migration complete!"
echo ""
echo "You can now start the app with: ./start.sh"
