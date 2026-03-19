const request = require("supertest")
const mongoose = require("mongoose")
const app = require("../server")

// Note: These tests require a running MongoDB instance
// For mock tests, additional setup would be needed

describe("API Health Check", () => {
  test("GET /api/health should return ok status", async () => {
    const response = await request(app).get("/api/health")
    expect(response.status).toBe(200)
    expect(response.body.status).toBe("ok")
  })
})

describe("Auth API", () => {
  const testUser = {
    email: `test${Date.now()}@example.com`,
    password: "testpassword123",
    name: "Test User",
  }

  test("POST /api/auth/register should create a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(testUser)

    expect(response.status).toBe(201)
    expect(response.body.user.email).toBe(testUser.email.toLowerCase())
    expect(response.body.token).toBeDefined()
  })

  test("POST /api/auth/login should authenticate user", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    })

    expect(response.status).toBe(200)
    expect(response.body.token).toBeDefined()
  })

  test("POST /api/auth/login with wrong password should fail", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: "wrongpassword",
    })

    expect(response.status).toBe(401)
  })
})

describe("Products API", () => {
  test("GET /api/products should return products", async () => {
    const response = await request(app).get("/api/products")

    expect(response.status).toBe(200)
    expect(response.body.products).toBeDefined()
    expect(Array.isArray(response.body.products)).toBe(true)
  })

  test("GET /api/products/featured should return featured products", async () => {
    const response = await request(app).get("/api/products/featured")

    expect(response.status).toBe(200)
    expect(response.body.products).toBeDefined()
  })
})

describe("Categories API", () => {
  test("GET /api/categories should return categories", async () => {
    const response = await request(app).get("/api/categories")

    expect(response.status).toBe(200)
    expect(response.body.categories).toBeDefined()
    expect(Array.isArray(response.body.categories)).toBe(true)
  })
})

// Cleanup
afterAll(async () => {
  await mongoose.connection.close()
})
