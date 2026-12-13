import jwt from 'jsonwebtoken';

// Reads the JWT from the "token" header (or ?token= for <img> requests)
const authUser = (req, res, next) => {
    const token = req.headers.token || req.query.token;
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not Authorized. Login Again' });
    }
    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET);
        if (!id) throw new Error('Not Authorized. Login Again');
        req.userId = id;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Session expired. Login Again' });
    }
};

export default authUser;
