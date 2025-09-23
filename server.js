// updated server.js (added name column, UPDATE/DELETE routes, minor fixes)
const express = require( 'express' );
const cors = require( 'cors' );
const helmet = require( 'helmet' );
const rateLimit = require( 'express-rate-limit' );
const sqlite3 = require( 'sqlite3' ).verbose();
const { open } = require( 'sqlite' );
const path = require( 'path' );
const bcrypt = require( 'bcryptjs' );
const jwt = require( 'jsonwebtoken' );
require( 'dotenv' ).config();

const app = express();
const PORT = process.env.PORT || 3001;

// Import regex patterns
const { extractAll, validate } = require( './regex-patterns.js' );

// Middleware
app.use( helmet() );
app.use( cors() );
app.use( express.json( { limit: '10mb' } ) );
app.use( express.static( 'public' ) );

// Rate limiting
const limiter = rateLimit( {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
} );
app.use( '/api/', limiter );

// Database connection
let db;

/**
 * Initialize SQLite database with required tables
 */
async function initializeDatabase ()
{
    try
    {
        db = await open( {
            filename: path.join( __dirname, 'data', 'extraction_validator.db' ),
            driver: sqlite3.Database
        } );

        // Create tables (added name to extraction_sessions)
        await db.exec( `
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_login DATETIME,
                is_active BOOLEAN DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS extraction_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                name VARCHAR(100),
                session_token VARCHAR(255) UNIQUE,
                input_text TEXT NOT NULL,
                extraction_results TEXT NOT NULL, -- JSON string
                extraction_stats TEXT NOT NULL,   -- JSON string
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                ip_address VARCHAR(45),
                user_agent TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );

            CREATE TABLE IF NOT EXISTS validation_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id INTEGER,
                data_type VARCHAR(20) NOT NULL,
                input_value TEXT NOT NULL,
                is_valid BOOLEAN NOT NULL,
                validation_time DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (session_id) REFERENCES extraction_sessions (id)
            );

            CREATE TABLE IF NOT EXISTS extraction_statistics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date DATE DEFAULT (date('now')),
                total_extractions INTEGER DEFAULT 0,
                total_validations INTEGER DEFAULT 0,
                emails_found INTEGER DEFAULT 0,
                urls_found INTEGER DEFAULT 0,
                phones_found INTEGER DEFAULT 0,
                credit_cards_found INTEGER DEFAULT 0,
                times_found INTEGER DEFAULT 0,
                html_tags_found INTEGER DEFAULT 0,
                hashtags_found INTEGER DEFAULT 0,
                currencies_found INTEGER DEFAULT 0,
                unique_users INTEGER DEFAULT 0,
                UNIQUE(date)
            );

            CREATE TABLE IF NOT EXISTS api_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                endpoint VARCHAR(100) NOT NULL,
                method VARCHAR(10) NOT NULL,
                user_id INTEGER,
                ip_address VARCHAR(45),
                response_time INTEGER,
                status_code INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );

            -- Create indexes for better performance
            CREATE INDEX IF NOT EXISTS idx_extraction_sessions_user_id ON extraction_sessions(user_id);
            CREATE INDEX IF NOT EXISTS idx_extraction_sessions_created_at ON extraction_sessions(created_at);
            CREATE INDEX IF NOT EXISTS idx_validation_logs_session_id ON validation_logs(session_id);
            CREATE INDEX IF NOT EXISTS idx_validation_logs_data_type ON validation_logs(data_type);
            CREATE INDEX IF NOT EXISTS idx_api_usage_created_at ON api_usage(created_at);
        `);

        console.log( 'Database initialized successfully' );
    } catch ( error )
    {
        console.error( 'Database initialization failed:', error );
        process.exit( 1 );
    }
}

// ... (rest of middleware and routes remain the same, but update INSERT for extraction_sessions to include name)

app.post( '/api/extract', async ( req, res ) =>
{
    try
    {
        const { text, name = 'Untitled Session' } = req.body;

        if ( !text || typeof text !== 'string' )
        {
            return res.status( 400 ).json( { error: 'Text input is required' } );
        }

        if ( text.length > 1000000 )
        { // 1MB limit
            return res.status( 413 ).json( { error: 'Text input too large (max 1MB)' } );
        }

        const extractionResults = extractAll( text );
        const stats = {};
        let totalItems = 0;

        Object.keys( extractionResults ).forEach( type =>
        {
            stats[ type ] = extractionResults[ type ].length;
            totalItems += extractionResults[ type ].length;
        } );

        const sessionData = {
            results: extractionResults,
            stats: { ...stats, totalItems },
            timestamp: new Date().toISOString(),
            textLength: text.length
        };

        // Save extraction session to database
        const sessionResult = await db.run( `
            INSERT INTO extraction_sessions (
                user_id, name, session_token, input_text, extraction_results, 
                extraction_stats, ip_address, user_agent
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            req.user ? req.user.id : null,
            name,
            generateSessionToken(),
            text.substring( 0, 10000 ), // Store first 10k chars
            JSON.stringify( extractionResults ),
            JSON.stringify( stats ),
            req.ip,
            req.get( 'User-Agent' )
        ] );

        // Update daily statistics
        await updateDailyStats( stats, req.user ? req.user.id : null );

        res.json( {
            sessionId: sessionResult.lastID,
            ...sessionData
        } );

    } catch ( error )
    {
        console.error( 'Extraction error:', error );
        res.status( 500 ).json( { error: 'Internal server error' } );
    }
} );

// Add UPDATE route
app.put( '/api/session/:id', authenticateToken, async ( req, res ) =>
{
    try
    {
        const { id } = req.params;
        const { name, input_text } = req.body;

        let extractionResults, stats;
        if ( input_text )
        {
            extractionResults = extractAll( input_text );
            stats = {};
            Object.keys( extractionResults ).forEach( type =>
            {
                stats[ type ] = extractionResults[ type ].length;
            } );
        }

        const result = await db.run( `
            UPDATE extraction_sessions SET
                name = COALESCE(?, name),
                input_text = COALESCE(?, input_text),
                extraction_results = COALESCE(?, extraction_results),
                extraction_stats = COALESCE(?, extraction_stats)
            WHERE id = ? AND user_id = ?
        `, [
            name,
            input_text,
            input_text ? JSON.stringify( extractionResults ) : null,
            input_text ? JSON.stringify( stats ) : null,
            id,
            req.user.id
        ] );

        if ( result.changes === 0 )
        {
            return res.status( 404 ).json( { error: 'Session not found or unauthorized' } );
        }

        res.json( { message: 'Session updated successfully' } );
    } catch ( error )
    {
        console.error( 'Update error:', error );
        res.status( 500 ).json( { error: 'Internal server error' } );
    }
} );

// Add DELETE route
app.delete( '/api/session/:id', authenticateToken, async ( req, res ) =>
{
    try
    {
        const { id } = req.params;

        const result = await db.run( `
            DELETE FROM extraction_sessions WHERE id = ? AND user_id = ?
        `, [ id, req.user.id ] );

        if ( result.changes === 0 )
        {
            return res.status( 404 ).json( { error: 'Session not found or unauthorized' } );
        }

        res.json( { message: 'Session deleted successfully' } );
    } catch ( error )
    {
        console.error( 'Delete error:', error );
        res.status( 500 ).json( { error: 'Internal server error' } );
    }
} );

// Update GET /api/history to include name
app.get( '/api/history', authenticateToken, async ( req, res ) =>
{
    try
    {
        const { page = 1, limit = 10 } = req.query;
        const offset = ( page - 1 ) * limit;

        const sessions = await db.all( `
            SELECT 
                id, name, session_token, extraction_stats, created_at,
                substr(input_text, 1, 100) as preview
            FROM extraction_sessions 
            WHERE user_id = ? 
            ORDER BY created_at DESC 
            LIMIT ? OFFSET ?
        `, [ req.user.id, parseInt( limit ), offset ] );

        const totalSessions = await db.get(
            'SELECT COUNT(*) as count FROM extraction_sessions WHERE user_id = ?',
            [ req.user.id ]
        );

        const sessionsWithStats = sessions.map( session => ( {
            ...session,
            extraction_stats: JSON.parse( session.extraction_stats ),
            preview: session.preview + ( session.input_text?.length > 100 ? '...' : '' )
        } ) );

        res.json( {
            sessions: sessionsWithStats,
            pagination: {
                currentPage: parseInt( page ),
                totalPages: Math.ceil( totalSessions.count / limit ),
                totalSessions: totalSessions.count,
                hasNext: ( page * limit ) < totalSessions.count,
                hasPrevious: page > 1
            }
        } );

    } catch ( error )
    {
        console.error( 'History error:', error );
        res.status( 500 ).json( { error: 'Internal server error' } );
    }
} );

// Update GET /api/session/:id to include name
app.get( '/api/session/:id', authenticateToken, async ( req, res ) =>
{
    try
    {
        const { id } = req.params;

        const session = await db.get( `
            SELECT * FROM extraction_sessions 
            WHERE id = ? AND user_id = ?
        `, [ id, req.user.id ] );

        if ( !session )
        {
            return res.status( 404 ).json( { error: 'Session not found' } );
        }

        res.json( {
            ...session,
            extraction_results: JSON.parse( session.extraction_results ),
            extraction_stats: JSON.parse( session.extraction_stats )
        } );

    } catch ( error )
    {
        console.error( 'Session retrieval error:', error );
        res.status( 500 ).json( { error: 'Internal server error' } );
    }
} );


