import express from 'express';

import cookieParser from "cookie-parser";
import {AdminUsers,MockUsers} from "./data/data.mjs";
import passport from 'passport';
import "./passport_startergies/local.stratergy.mjs";

//import "./passport_startergies/discord.0Auth.stratergy.mjs"
import { dbConnect } from './middleware/database_connection.mjs';
import { sessionConfig } from './middleware/sessions_configuration.mjs';

import ProductsRouter from "./routes/api/products.mjs";

import UsersRouter from "./routes/api/users.mjs";

import AuthRoutes from "./routes/api/admin_routes.mjs";


const app = express();

await dbConnect();

app.use(cookieParser(process.env.SESSION_SECRET));


app.use(sessionConfig);


app.use(passport.initialize());
app.use(passport.session());
app.use(express.json());
app.use(UsersRouter);
app.use(ProductsRouter);
app.use("/api/admin", AuthRoutes);




const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

app.get("/", (req, res) => {
    
    res.cookie(
        "username","Oswald",
        {maxAge:60000*5,signed: true}
    );
    console.log(req.session);
    console.log(req.signedCookies);
    console.log(req.session.id);
    req.session.visited = true;
    res.send("Welcome to the home page for siqfit");
});

//route handler for loging in users







app.get("/api/login/auth/discord", passport.authenticate("discord"));

app.get("/api/login/auth/discord/redirect", passport.authenticate("discord"),
(req,res)=>{
  res.sendStatus(200);
});



//this is the page we creae authorised sessions in accordance to whether the user trying to login is an admin
app.post("/api/auth/", (req, res) => {
  const { body } = req;

  if (!body.username || !body.name) {
    return res.status(400).json({ message: "you must provide both username and name" });
  }

  // find a single user by name
  const user = AdminUsers.find(u => u.name === body.name);

  if (!user) {
    return res.status(404).json({ message: "no user matches the name you have entered" });
  }

  if (body.username !== user.username) {
    return res.status(404).json({ message: "no user matches the username/password you have entered" });
  }

  if (body.username === user.username && body.name === user.name) {
    req.session.user = user.name;
    return res.json({ message: "user logged in and authorized, proceed to the following pages" });
  }
});



app.get("/api/auth/users", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const user = AdminUsers.find(u => u.name === req.session.user);

    if (!user) {
        return res.status(404).json({ message: "Unauthorized session user" });
    }

    res.json({ message: `welcome ${user.name} here are ALL the users........`, users: MockUsers });
});

///api/aut/discord/redirect/
