import express from 'express'

const app = express();

app.get('/', (req, res) => {
    res.status(200).json({
        message: "EventHive Server is running"
    })
})

export default app