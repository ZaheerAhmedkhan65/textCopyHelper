//config/app.js
const express = require('express');
const app = express();
const path = require('path');
const expressLayouts = require("express-ejs-layouts");
// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(expressLayouts);
app.use(express.static(path.join(__dirname, '../public')));


app.use((req, res, next) => {
    res.locals.layout = "layouts/application";
    res.locals.title = "Copy";
    next();
});

app.get("/", (req, res)=>{
    res.render("home")
})

module.exports = app