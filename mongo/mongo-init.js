db = db.getSiblingDB('package_management');
db.createCollection('packages');
db.pets.insertOne({ name: "Sample Package", version: "1.0.0", description: "This is a sample package." });
