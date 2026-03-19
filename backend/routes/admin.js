
const { Router } = require('express');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const bcrypt = require('bcryptjs');

const adminRouter = Router();
const { adminModel, courseModel } = require("../db");

const { adminMiddleware } = require('../middleware/admin');
const JWT_ADMIN_PASSWORD  = process.env.JWT_ADMIN_PASSWORD;

adminRouter.post('/signup', async (req, res) => {
    // zod validation
    const requiredBody = z.object({
        email: z.string().email().min(5).max(25),
        password: z.string().min(3).max(25),
        firstName: z.string().min(3).max(25),
        lastName: z.string().min(3).max(25)
    })

    const parsedDataWithSuccess = requiredBody.safeParse(req.body);

    if(!parsedDataWithSuccess) {
        res.json({
            message: 'Incorrect format'
        })
    }

    const { email, password, firstName, lastName } = req.body;

    const hashedPassword = await bcrypt.hash(password, 5);

    await adminModel.create({
        email: email,
        password: hashedPassword,
        firstName: firstName,
        lastName: lastName
    })

    res.json({
        message: 'You have been logged in'
    })
})

adminRouter.post('/signin', async (req, res) => {
    const {email, password } = req.body;

    const admin = await adminModel.findOne({
        email
    })

    if(!admin) {
        res.status(403).json({
            message: 'User does not exist'
        })
    }

    const matchPassword = await bcrypt.compare(password, admin.password);

    if(matchPassword) {
        const token = jwt.sign({
            id: admin._id.toString()
        }, JWT_ADMIN_PASSWORD);

        res.json({
            token: token
        })
    }
    else {
        res.json({
            message: 'Incorrect credentials'
        })
    }
})

adminRouter.post('/course', adminMiddleware, async (req, res) => {
    const adminId = req.userId;

    const { title, description, imageUrl, price } = req.body;

    const course = await courseModel.create({
        title, description, imageUrl, price, creatorId: adminId
    });

    res.json({
        message: 'Course created',
        courseId: course._id
    })
})

adminRouter.get('/course/created', adminMiddleware, async (req, res) => {
    const adminId = req.userId;

    const courses = await courseModel.find({
        creatorId: adminId
    })

    res.json({
        message: 'Course displayed',
        courses
    })
})

adminRouter.put('/course', adminMiddleware, async (req, res) => {
    const adminId = req.userId;

    const {title, description, imageUrl, price, courseId } = req.body;
    
    const course = await courseModel.updateOne({
        _id: courseId,
        creatorId: adminId
    }, {
        title: title,
        description: description,
        imageUrl: imageUrl,
        price: price,
        creatorId: adminId
    })

    res.json({
        message: 'Course updated',
        courseId: course._id
    })
})


module.exports = {
    adminRouter: adminRouter
}