const express = require( "express" );
const cors = require( "cors" );
const bodyParser = require( "body-parser" );
const bcrypt = require( "bcryptjs" );
const jwt = require( "jsonwebtoken" );
const sqlite3 = require( "sqlite3" ).verbose();

const app = express();
const PORT = 5000;
const SECRET = "supersecretkey"; // replace in production

app.use( cors() );
app.use( bodyParser.json() );

// Database setup
const db = new sqlite3.Database( "./data.db" );
db.run( `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    email TEXT UNIQUE,
    password TEXT
)`);
db.run( `CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    input_text TEXT,
    extraction_results TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Middleware for token check
function auth ( req, res, next )
{
    const token = req.headers[ "authorization" ]?.split( " " )[ 1 ];
    if ( !token ) return res.status( 401 ).json( { error: "Unauthorized" } );
    jwt.verify( token, SECRET, ( err, user ) =>
    {
        if ( err ) return res.status( 403 ).json( { error: "Forbidden" } );
        req.user = user;
        next();
    } );
}

// Register
app.post( "/api/auth/register", ( req, res ) =>
{
    const { username, email, password } = req.body;
    const hash = bcrypt.hashSync( password, 10 );
    db.run( "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
        [ username, email, hash ],
        function ( err )
        {
            if ( err ) return res.status( 400 ).json( { error: "User already exists" } );
            const token = jwt.sign( { id: this.lastID, email }, SECRET );
            res.json( { token } );
        } );
} );

// Login
app.post( "/api/auth/login", ( req, res ) =>
{
    const { username, password } = req.body;
    db.get( "SELECT * FROM users WHERE username = ?", [ username ], ( err, user ) =>
    {
        if ( !user || !bcrypt.compareSync( password, user.password ) )
        {
            return res.status( 401 ).json( { error: "Invalid credentials" } );
        }
        const token = jwt.sign( { id: user.id, email: user.email }, SECRET );
        res.json( { token } );
    } );
} );

// Save extraction
app.post( "/api/extract", auth, ( req, res ) =>
{
    const { text, name } = req.body;
    const extraction_results = {}; // Add regex processing here if needed
    db.run( "INSERT INTO sessions (user_id, name, input_text, extraction_results) VALUES (?, ?, ?, ?)",
        [ req.user.id, name, text, JSON.stringify( extraction_results ) ],
        function ( err )
        {
            if ( err ) return res.status( 500 ).json( { error: "Failed to save" } );
            res.json( { stats: {}, results: extraction_results } );
        } );
} );

// History
app.get( "/api/history", auth, ( req, res ) =>
{
    db.all( "SELECT * FROM sessions WHERE user_id = ?", [ req.user.id ], ( err, rows ) =>
    {
        if ( err ) return res.status( 500 ).json( { error: "Failed to fetch" } );
        res.json( { sessions: rows } );
    } );
} );

app.listen( PORT, () => console.log( `✅ Server running on http://localhost:${ PORT }` ) );
