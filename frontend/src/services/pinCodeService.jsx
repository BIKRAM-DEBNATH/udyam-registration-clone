import axios from "axios"

class PinCodeService {
  constructor() {
    this.baseURL = "https://api.postalpincode.in/pincode"
    this.cache = new Map()
  }

  async getLocationByPinCode(pinCode) {
    // Validate PIN code format
    if (!/^[0-9]{6}$/.test(pinCode)) {
      throw new Error("Invalid PIN code format")
    }

    // Check cache first
    if (this.cache.has(pinCode)) {
      return this.cache.get(pinCode)
    }

    try {
      console.log(`[PIN Service] Fetching location for PIN: ${pinCode}`)

      const response = await axios.get(`${this.baseURL}/${pinCode}`, {
        timeout: 5000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      if (response.data && response.data[0] && response.data[0].Status === "Success") {
        const postOffices = response.data[0].PostOffice

        if (postOffices && postOffices.length > 0) {
          const location = {
            city: postOffices[0].District,
            state: postOffices[0].State,
            country: postOffices[0].Country,
            pinCode: pinCode,
            postOffices: postOffices.map((po) => ({
              name: po.Name,
              district: po.District,
              state: po.State,
            })),
          }

          // Cache the result
          this.cache.set(pinCode, location)
          console.log(`[PIN Service] Location found:`, location)

          return location
        }
      }

      throw new Error("No location data found for this PIN code")
    } catch (error) {
      console.error(`[PIN Service] Error fetching location for ${pinCode}:`, error.message)

      throw new Error(`Unable to fetch location for PIN code ${pinCode}`)
    }
  }

  clearCache() {
    this.cache.clear()
  }
}

export default new PinCodeService()
