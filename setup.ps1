Write-Host "Setting up MERN Store Rating project..."

Push-Location -Path $PSScriptRoot

Write-Host "Installing backend dependencies..."
cd backend
npm install

Write-Host "Installing frontend dependencies..."
cd ..\frontend
npm install

Write-Host "Setup complete."
Write-Host "Run backend: cd backend; npm run dev"
Write-Host "Run frontend: cd frontend; npm run dev"

Pop-Location
