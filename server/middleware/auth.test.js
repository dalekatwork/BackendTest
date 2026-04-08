import { describe, it, expect, beforeAll, afterAll, afterEach } from '@jest/globals'
import request from 'supertest'
import mongoose from 'mongoose'
import app from '../app.js'
import User from '../models/user.js'
import { connectDB, disconnectDB, clearDB } from '../tests/setup.js'
import { generateToken } from '../tests/helpers/token.js'

beforeAll(async () => { await connectDB() })
afterAll(async () => { await disconnectDB() })
afterEach(async () => { await clearDB() })

describe('verifyIsSameUser middleware — GET /api/v1/users/:userId', () => {

    it('allows access when the token user ID matches the requested userId', async () => {
        const user = await User.create({ username: 'john', phone: '0300000001', role: 'client' })
        const token = generateToken({ _id: user._id.toString(), role: 'client' })

        const res = await request(app)
            .get(`/api/v1/users/${user._id}`)
            .set('authtoken', token)

        expect(res.status).toBe(200)
        expect(res.body.success).toBe(true)
        expect(res.body.result._id).toBe(user._id.toString())
    })

    it('blocks access when the token user ID does not match and role is not privileged', async () => {
        const user = await User.create({ username: 'jane', phone: '0300000002', role: 'client' })
        const differentId = new mongoose.Types.ObjectId().toString()
        const token = generateToken({ _id: differentId, role: 'client' })

        const res = await request(app)
            .get(`/api/v1/users/${user._id}`)
            .set('authtoken', token)

        expect(res.status).toBe(403)
    })

    it('allows access when the token user has manager role (different ID)', async () => {
        const user = await User.create({ username: 'emp1', phone: '0300000003', role: 'employee' })
        const managerId = new mongoose.Types.ObjectId().toString()
        const token = generateToken({ _id: managerId, role: 'manager' })

        const res = await request(app)
            .get(`/api/v1/users/${user._id}`)
            .set('authtoken', token)

        expect(res.status).toBe(200)
    })

    it('allows access when the token user has super_admin role (different ID)', async () => {
        const user = await User.create({ username: 'emp2', phone: '0300000004', role: 'employee' })
        const adminId = new mongoose.Types.ObjectId().toString()
        const token = generateToken({ _id: adminId, role: 'super_admin' })

        const res = await request(app)
            .get(`/api/v1/users/${user._id}`)
            .set('authtoken', token)

        expect(res.status).toBe(200)
    })

    it('returns 401 when no token is provided', async () => {
        const user = await User.create({ username: 'emp3', phone: '0300000005', role: 'employee' })

        const res = await request(app)
            .get(`/api/v1/users/${user._id}`)

        expect(res.status).toBe(401)
    })
})
