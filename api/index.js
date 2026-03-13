const express = require('express')
var cors = require('cors')
const app = express()
const port = 3000

const eventsController = require('./controllers/eventsController');

app.use(cors())

app.get('/events', eventsController.getEvents)

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})