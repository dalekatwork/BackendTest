import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  afterEach,
} from "@jest/globals";
import request from "supertest";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import app from "../app.js";
import User from "../models/user.js";
import { connectDB, disconnectDB, clearDB } from "../tests/setup.js";
import { generateToken } from "../tests/helpers/token.js";

const employeeToken = () => generateToken({ _id: "emp123", role: "employee" });
const managerToken = () => generateToken({ _id: "mgr123", role: "manager" });

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});
afterEach(async () => {
  await clearDB();
});

describe("POST /api/v1/users/create/client", () => {
  it("returns 400 when username is missing", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({ phone: "0300000001" });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when phone is missing", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({ username: "johndoe" });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when email format is invalid", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({
        username: "johndoe",
        phone: "0300000001",
        email: "not-an-email",
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid Email Address");
  });

  it("returns 400 when username is already taken", async () => {
    await User.create({
      username: "johndoe",
      phone: "0300000001",
      role: "client",
    });

    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({ username: "johndoe", phone: "0300000002" });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Username already exist");
  });

  it("returns 400 when email is already taken", async () => {
    await User.create({
      username: "existing",
      phone: "0300000001",
      email: "taken@test.com",
      role: "client",
    });

    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({
        username: "newuser",
        phone: "0300000002",
        email: "taken@test.com",
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Email already exist");
  });

  it("creates client successfully with valid data", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({
        username: "newclient",
        phone: "0300000001",
        firstName: "John",
        lastName: "Doe",
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.result.role).toBe("client");
    expect(res.body.result.username).toBe("newclient");
  });

  it("creates client with valid email successfully", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({
        username: "emailclient",
        phone: "0300000002",
        email: "valid@test.com",
      });

    expect(res.status).toBe(200);
    expect(res.body.result.email).toBe("valid@test.com");
  });

  it("always assigns role as client regardless of body", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .set("authtoken", employeeToken())
      .send({
        username: "roleclient",
        phone: "0300000003",
        role: "super_admin",
      });

    expect(res.status).toBe(200);
    expect(res.body.result.role).toBe("client");
  });

  it("returns 401 when no token is provided", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/client")
      .send({ username: "notoken", phone: "0300000001" });

    expect(res.status).toBe(401);
  });
});

// ─────────────────────────────────────────────
// createEmployee
// ─────────────────────────────────────────────
describe("POST /api/v1/users/create/employee", () => {
  const validPayload = {
    firstName: "Alice",
    lastName: "Smith",
    username: "alice",
    phone: "0300000001",
    password: "secret123",
  };

  it("returns 400 when firstName is missing", async () => {
    const { firstName, ...rest } = validPayload;
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(rest);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when lastName is missing", async () => {
    const { lastName, ...rest } = validPayload;
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(rest);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when username is missing", async () => {
    const { username, ...rest } = validPayload;
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(rest);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when phone is missing", async () => {
    const { phone, ...rest } = validPayload;
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(rest);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when password is missing", async () => {
    const { password, ...rest } = validPayload;
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(rest);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Make sure to provide all the fields");
  });

  it("returns 400 when email format is invalid", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send({ ...validPayload, email: "bademail" });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid Email Address");
  });

  it("returns 400 when username is already taken", async () => {
    await User.create({
      username: "alice",
      phone: "0300000099",
      role: "employee",
    });

    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(validPayload);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Username already exist");
  });

  it("creates employee successfully with valid data", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(validPayload);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.result.role).toBe("employee");
    expect(res.body.result.username).toBe("alice");
  });

  it("stores a hashed password, not plain text", async () => {
    await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send(validPayload);

    const stored = await User.findOne({ username: "alice" });
    expect(stored.password).not.toBe("secret123");
    const isMatch = await bcrypt.compare("secret123", stored.password);
    expect(isMatch).toBe(true);
  });

  it("always assigns role as employee regardless of body", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", managerToken())
      .send({ ...validPayload, role: "super_admin" });

    expect(res.status).toBe(200);
    expect(res.body.result.role).toBe("employee");
  });

  it("returns 403 when called with employee-level token", async () => {
    const res = await request(app)
      .post("/api/v1/users/create/employee")
      .set("authtoken", employeeToken())
      .send(validPayload);

    expect(res.status).toBe(403);
  });
});

// ─────────────────────────────────────────────
// updateUser
// ─────────────────────────────────────────────
describe("PUT /api/v1/users/:userId", () => {
  it("returns 404 when user does not exist", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const token = generateToken({ _id: fakeId.toString(), role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${fakeId}`)
      .set("authtoken", token)
      .send({ firstName: "Ghost" });

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("User not found");
  });

  it("returns 400 when email format is invalid", async () => {
    const user = await User.create({
      username: "bob",
      phone: "0300000001",
      role: "client",
    });
    const token = generateToken({ _id: user._id.toString(), role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ email: "not-valid" });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid Email Address");
  });

  it("returns 400 when the new username is already taken by another user", async () => {
    await User.create({
      username: "takenname",
      phone: "0300000099",
      role: "client",
    });
    const user = await User.create({
      username: "bob",
      phone: "0300000001",
      role: "client",
    });
    const token = generateToken({ _id: user._id.toString(), role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ username: "takenname" });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Username already exist");
  });

  it("updates allowed fields successfully", async () => {
    const user = await User.create({
      username: "bob",
      phone: "0300000001",
      role: "client",
    });
    const token = generateToken({ _id: user._id.toString(), role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({
        firstName: "Bobby",
        lastName: "Brown",
        city: "Karachi",
        phone: "0311111111",
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.result.firstName).toBe("Bobby");
    expect(res.body.result.lastName).toBe("Brown");
    expect(res.body.result.city).toBe("Karachi");
    expect(res.body.result.phone).toBe("0311111111");
  });

  it("does not change role even if role is included in body", async () => {
    const user = await User.create({
      username: "bob",
      phone: "0300000001",
      role: "client",
    });
    const token = generateToken({ _id: user._id.toString(), role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ firstName: "Bobby", role: "super_admin" });

    expect(res.status).toBe(200);
    expect(res.body.result.role).toBe("client");
  });

  it("does not change password even if password is included in body", async () => {
    const user = await User.create({
      username: "bob",
      phone: "0300000001",
      role: "client",
      password: "oldpass",
    });
    const token = generateToken({ _id: user._id.toString(), role: "client" });

    await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ firstName: "Bobby", password: "hackedpass" });

    const stored = await User.findById(user._id);
    expect(stored.password).toBe("oldpass");
  });

  it("allows updating to the same username without conflict error", async () => {
    const user = await User.create({
      username: "bob",
      phone: "0300000001",
      role: "client",
    });
    const token = generateToken({ _id: user._id.toString(), role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ username: "bob", city: "Lahore" });

    expect(res.status).toBe(200);
    expect(res.body.result.username).toBe("bob");
  });

  it("allows a manager to update a different user", async () => {
    const user = await User.create({
      username: "emp",
      phone: "0300000001",
      role: "employee",
    });
    const managerId = new mongoose.Types.ObjectId().toString();
    const token = generateToken({ _id: managerId, role: "manager" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ city: "Islamabad" });

    expect(res.status).toBe(200);
    expect(res.body.result.city).toBe("Islamabad");
  });

  it("returns 403 when a different non-privileged user tries to update", async () => {
    const user = await User.create({
      username: "emp",
      phone: "0300000001",
      role: "employee",
    });
    const otherId = new mongoose.Types.ObjectId().toString();
    const token = generateToken({ _id: otherId, role: "client" });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .set("authtoken", token)
      .send({ city: "Islamabad" });

    expect(res.status).toBe(403);
  });

  it("returns 401 when no token is provided", async () => {
    const user = await User.create({
      username: "emp",
      phone: "0300000001",
      role: "employee",
    });

    const res = await request(app)
      .put(`/api/v1/users/${user._id}`)
      .send({ city: "Islamabad" });

    expect(res.status).toBe(401);
  });
});
