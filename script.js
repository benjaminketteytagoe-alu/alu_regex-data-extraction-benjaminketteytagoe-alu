// updated script.js with API integration
// Regular Expression Patterns for Individual Validation
const patterns = {
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    url: /^https?:\/\/(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*(?:\/[^\s]*)?$/,
    phone: /^(?:\(\d{3}\)\s?|\d{3}[-.]?)\d{3}[-.]?\d{4}$/,
    creditCard: /^(?:\d{4}[\s-]?){3}\d{4}$/,
    time: /^(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:1[0-2]|0?[1-9]):[0-5]\d\s?(?:AM|PM|am|pm))$/,
    htmlTag: /^<[a-zA-Z][a-zA-Z0-9]*(?:\s+[a-zA-Z-]+(?:="[^"]*")?)*\s*\/?>$/,
    hashtag: /^#[a-zA-Z0-9_]+$/,
    currency: /^\$(?:\d{1,3}(?:,\d{3})*|\d+)(?:\.\d{2})?$/
};

// ... (validateInput, setupValidators remain the same)

// Authentication and App Visibility
function showApp ()
{
    document.getElementById( 'auth-section' ).style.display = 'none';
    document.getElementById( 'app-content' ).style.display = 'block';
    loadHistory();
}

function checkAuth ()
{
    if ( localStorage.getItem( 'token' ) )
    {
        showApp();
    }
}

document.getElementById( 'register-form' ).addEventListener( 'submit', async ( e ) =>
{
    e.preventDefault();
    const username = document.getElementById( 'reg-username' ).value;
    const email = document.getElementById( 'reg-email' ).value;
    const password = document.getElementById( 'reg-password' ).value;
    try
    {
        const res = await fetch( '/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify( { username, email, password } )
        } );
        const data = await res.json();
        if ( res.ok )
        {
            localStorage.setItem( 'token', data.token );
            showApp();
        } else
        {
            alert( data.error );
        }
    } catch ( err )
    {
        console.error( err );
    }
} );

document.getElementById( 'login-form' ).addEventListener( 'submit', async ( e ) =>
{
    e.preventDefault();
    const username = document.getElementById( 'login-username' ).value;
    const password = document.getElementById( 'login-password' ).value;
    try
    {
        const res = await fetch( '/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify( { username, password } )
        } );
        const data = await res.json();
        if ( res.ok )
        {
            localStorage.setItem( 'token', data.token );
            showApp();
        } else
        {
            alert( data.error );
        }
    } catch ( err )
    {
        console.error( err );
    }
} );

// Bulk Extraction with API
async function extractAllData ()
{
    const text = document.getElementById( 'bulk-text' ).value;
    const name = document.getElementById( 'session-name' ).value || 'Untitled';

    if ( !text.trim() )
    {
        alert( 'Please enter some text to extract data from.' );
        return;
    }

    try
    {
        const res = await fetch( '/api/extract', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ localStorage.getItem( 'token' ) }`
            },
            body: JSON.stringify( { text, name } )
        } );
        const data = await res.json();
        if ( res.ok )
        {
            updateStatistics( data.stats );
            displayResults( data.results );
            loadHistory(); // Refresh history
        } else
        {
            alert( data.error );
        }
    } catch ( err )
    {
        console.error( err );
    }
}

// Load History
async function loadHistory ()
{
    try
    {
        const res = await fetch( '/api/history', {
            headers: { 'Authorization': `Bearer ${ localStorage.getItem( 'token' ) }` }
        } );
        const data = await res.json();
        const tbody = document.querySelector( '#sessions-table tbody' );
        tbody.innerHTML = '';
        data.sessions.forEach( session =>
        {
            const tr = document.createElement( 'tr' );
            tr.innerHTML = `
                <td>${ session.id }</td>
                <td>${ session.name || 'Untitled' }</td>
                <td>${ session.created_at }</td>
                <td>
                    <button onclick="viewSession(${ session.id })">View</button>
                    <button onclick="editSession(${ session.id })">Edit</button>
                    <button onclick="deleteSession(${ session.id })">Delete</button>
                </td>
            `;
            tbody.appendChild( tr );
        } );
    } catch ( err )
    {
        console.error( err );
    }
}

// View Session
async function viewSession ( id )
{
    try
    {
        const res = await fetch( `/api/session/${ id }`, {
            headers: { 'Authorization': `Bearer ${ localStorage.getItem( 'token' ) }` }
        } );
        const data = await res.json();
        if ( res.ok )
        {
            const content = document.getElementById( 'view-content' );
            content.innerHTML = `<h4>${ data.name }</h4><pre>${ JSON.stringify( data.extraction_results, null, 2 ) }</pre>`;
            document.getElementById( 'view-section' ).style.display = 'block';
        } else
        {
            alert( data.error );
        }
    } catch ( err )
    {
        console.error( err );
    }
}

// Edit Session
let currentEditId;
async function editSession ( id )
{
    currentEditId = id;
    try
    {
        const res = await fetch( `/api/session/${ id }`, {
            headers: { 'Authorization': `Bearer ${ localStorage.getItem( 'token' ) }` }
        } );
        const data = await res.json();
        if ( res.ok )
        {
            document.getElementById( 'edit-name' ).value = data.name || '';
            document.getElementById( 'edit-text' ).value = data.input_text;
            document.getElementById( 'edit-section' ).style.display = 'block';
        } else
        {
            alert( data.error );
        }
    } catch ( err )
    {
        console.error( err );
    }
}

document.getElementById( 'edit-form' ).addEventListener( 'submit', async ( e ) =>
{
    e.preventDefault();
    const name = document.getElementById( 'edit-name' ).value;
    const input_text = document.getElementById( 'edit-text' ).value;
    try
    {
        const res = await fetch( `/api/session/${ currentEditId }`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ localStorage.getItem( 'token' ) }`
            },
            body: JSON.stringify( { name, input_text } )
        } );
        if ( res.ok )
        {
            document.getElementById( 'edit-section' ).style.display = 'none';
            loadHistory();
        } else
        {
            const data = await res.json();
            alert( data.error );
        }
    } catch ( err )
    {
        console.error( err );
    }
} );

// Delete Session
async function deleteSession ( id )
{
    if ( confirm( 'Are you sure?' ) )
    {
        try
        {
            const res = await fetch( `/api/session/${ id }`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${ localStorage.getItem( 'token' ) }` }
            } );
            if ( res.ok )
            {
                loadHistory();
            } else
            {
                const data = await res.json();
                alert( data.error );
            }
        } catch ( err )
        {
            console.error( err );
        }
    }
}

// ... (rest of functions: updateStatistics, displayResults, escapeHtml, loadSampleData, etc.)

// Initialize
checkAuth();
setupValidators();
initializeApp();