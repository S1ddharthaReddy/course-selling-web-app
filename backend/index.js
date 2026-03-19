require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const { userRouter } = require('./routes/user');
const { adminRouter } = require('./routes/admin');
const { courseRouter } = require('./routes/course');

const PORT = 3000;
const app = express();

app.use(express.json());

// routes
app.use('/api/v1/user', userRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/course', courseRouter);

async function main(){
    await mongoose.connect(process.env.MONGO_URL);

    app.listen(PORT, () => {
        console.log(`server is running on port ${PORT}`)
    })
}

main();
