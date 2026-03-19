
const { Router } = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { userModel, courseModel, purchaseModel } = require('../db');

const userRouter = Router();
const JWT_USER_PASSWORD = process.env.JWT_USER_PASSWORD;
const { userMiddleware } = require("../middleware/user");


userRouter.post('/signup', async (req, res) => {
    // zod validation
    const requiredBody = z.object({
        email: z.string().min(3).max(40).email({ message: "Invalid email address" }),
        password: z.string().min(3).max(25),
        firstName: z.string().min(3).max(25),
        lastName: z.string().min(3).max(25)
    })

    const parsedDataWithSuccess = requiredBody.safeParse(req.body);

    if(!parsedDataWithSuccess) {
        res.json({
            message: "Incorrect format",
            error: parsedDataWithSuccess.error
        })
    }

    const { email, password, firstName, lastName } = req.body;

    // hashing the password & then store in db
    const hashedPassword = await bcrypt.hash(password, 5);

    await userModel.create({
        email: email,
        password: hashedPassword,
        firstName: firstName,
        lastName: lastName
    })

    res.json({
        message: "You are logged in"
    })
})

userRouter.post('/signin', async (req, res) => {
    const {email, password} = req.body;

    const user = await userModel.findOne({
        email: email
    });

    if(!user) {
        return res.status(403).json({
            message: 'User does not Exist'
        })
    }

    const matchPassword = await bcrypt.compare(password, user.password);

    if(matchPassword) {
        const token = jwt.sign({
            id: user._id.toString()
        }, JWT_USER_PASSWORD);

        res.json({
            token: token
        })
    }
    else {
        return res.status(403).json({
            message: 'Incorrect Credentials'
        })
    }
})

userRouter.get('/purchases', userMiddleware, async (req, res) => {

    const userId = req.userId;

    const purchases = await purchaseModel.find({
        userId
    })

    const courseData = await courseModel.find({
        _id: {$in: purchases.map(x => x.courseId)}
    })

    res.json({
        purchases,
        courseData
    })
})

module.exports = {
    userRouter: userRouter
}