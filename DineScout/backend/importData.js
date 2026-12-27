const mongoose = require("mongoose");
const csv = require("csvtojson");
const Restaurant = require("./models/Restaurant");

require("dotenv").config();

// Connect MongoDB
mongoose.connect(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/dinescout"
);

// Check valid number
function isValidNumber(val) {
  return val !== "" && val !== null && !isNaN(Number(val));
}

async function importData() {
  try {

    const data = await csv().fromFile("../dataset/zomato.csv");

    const cleanData = [];

    for (let item of data) {

      const rating = item["Aggregate rating"];
      const cost = item["Average Cost for two"];
      const lat = item.latitude ?? item.Latitude;
      const lon = item.longitude ?? item.Longitude;

      if (
        isValidNumber(rating) &&
        isValidNumber(cost) &&
        isValidNumber(lat) &&
        isValidNumber(lon)
      ) {

        cleanData.push({
          name: item["Restaurant Name"],
          cuisines: item["Cuisines"],
          city: item.City, address: item.Address, locality: item.Locality,
          votes: Number(item.Votes) || 0, priceRange: Number(item["Price range"]) || 1,
          rating: Number(rating),
          cost: Number(cost),
          latitude: Number(lat),
          longitude: Number(lon)
        });
      }
    }

    if (!cleanData.length) throw new Error("Empty restaurant dataset");
    if (await Restaurant.exists({})) return process.exit(0);

    // Insert new data
    await Restaurant.insertMany(cleanData);

    console.log("✅ Imported:", cleanData.length, "restaurants");

    process.exit();

  } catch (err) {
    console.error("Restaurant import failed"); process.exit(1);
  }
}

importData();
