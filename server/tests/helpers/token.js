import jwt from 'jsonwebtoken'

/**
 * Generate a signed JWT token for testing.
 * @param {object} payload - e.g. { _id: 'someId', role: 'employee' }
 */
export const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET)
}
