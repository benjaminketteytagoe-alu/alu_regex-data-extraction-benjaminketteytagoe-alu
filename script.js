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

// Global extraction patterns for bulk processing
const extractionPatterns = {
    email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    url: /https?:\/\/(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*(?:\/[^\s]*)*/g,
    phone: /(?:\(\d{3}\)\s?|\d{3}[-.]?)\d{3}[-.]?\d{4}/g,
    creditCard: /(?:\d{4}[\s-]?){3}\d{4}/g,
    time: /(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:1[0-2]|0?[1-9]):[0-5]\d\s?(?:AM|PM|am|pm))/g,
    htmlTag: /<[a-zA-Z][a-zA-Z0-9]*(?:\s+[a-zA-Z-]+(?:="[^"]*")?)*\s*\/?>/g,
    hashtag: /#[a-zA-Z0-9_]+/g,
    currency: /\$(?:\d{1,3}(?:,\d{3})*|\d+)(?:\.\d{2})?/g
};

/**
 * Validates input against a specific pattern and updates UI
 * @param {string} inputId - ID of the input element
 * @param {RegExp} pattern - Regular expression pattern to validate against
 * @param {string} feedbackId - ID of the feedback element
 * @param {string} groupId - ID of the input group element
 */
function validateInput ( inputId, pattern, feedbackId, groupId )
{
    const input = document.getElementById( inputId );
    const feedback = document.getElementById( feedbackId );
    const group = document.getElementById( groupId );

    const value = input.value.trim();

    if ( !value )
    {
        group.className = 'input-group';
        feedback.textContent = '';
        return;
    }

    if ( pattern.test( value ) )
    {
        group.className = 'input-group valid';
        feedback.className = 'feedback valid';
        feedback.textContent = '✓ Valid format detected!';
    } else
    {
        group.className = 'input-group invalid';
        feedback.className = 'feedback invalid';
        feedback.textContent = '✗ Invalid format. Check examples below.';
    }
}

/**
 * Sets up event listeners for all validator inputs
 */
function setupValidators ()
{
    const validators = [
        {
            input: 'email-input',
            pattern: patterns.email,
            feedback: 'email-feedback',
            group: 'email-group'
        },
        {
            input: 'url-input',
            pattern: patterns.url,
            feedback: 'url-feedback',
            group: 'url-group'
        },
        {
            input: 'phone-input',
            pattern: patterns.phone,
            feedback: 'phone-feedback',
            group: 'phone-group'
        },
        {
            input: 'card-input',
            pattern: patterns.creditCard,
            feedback: 'card-feedback',
            group: 'card-group'
        },
        {
            input: 'time-input',
            pattern: patterns.time,
            feedback: 'time-feedback',
            group: 'time-group'
        },
        {
            input: 'html-input',
            pattern: patterns.htmlTag,
            feedback: 'html-feedback',
            group: 'html-group'
        },
        {
            input: 'hashtag-input',
            pattern: patterns.hashtag,
            feedback: 'hashtag-feedback',
            group: 'hashtag-group'
        },
        {
            input: 'currency-input',
            pattern: patterns.currency,
            feedback: 'currency-feedback',
            group: 'currency-group'
        }
    ];

    validators.forEach( validator =>
    {
        const input = document.getElementById( validator.input );
        if ( input )
        {
            input.addEventListener( 'input', () =>
            {
                validateInput( validator.input, validator.pattern, validator.feedback, validator.group );
            } );
        }
    } );
}

/**
 * Extracts all data types from bulk text input
 */
function extractAllData ()
{
    const text = document.getElementById( 'bulk-text' ).value;

    if ( !text.trim() )
    {
        alert( 'Please enter some text to extract data from.' );
        return;
    }

    const results = {};
    const counts = {};

    // Extract each data type
    Object.keys( extractionPatterns ).forEach( type =>
    {
        const matches = text.match( extractionPatterns[ type ] ) || [];
        results[ type ] = [ ...new Set( matches ) ]; // Remove duplicates
        counts[ type ] = results[ type ].length;
    } );

    // Update statistics
    updateStatistics( counts );

    // Display results
    displayResults( results );
}

/**
 * Updates the statistics dashboard
 * @param {Object} counts - Object containing counts for each data type
 */
function updateStatistics ( counts )
{
    const statsContainer = document.getElementById( 'extraction-stats' );
    statsContainer.style.display = 'grid';

    Object.keys( counts ).forEach( type =>
    {
        const countElement = document.getElementById( type + '-count' );
        if ( countElement )
        {
            countElement.textContent = counts[ type ];

            // Add animation effect
            countElement.style.transform = 'scale(1.2)';
            setTimeout( () =>
            {
                countElement.style.transform = 'scale(1)';
            }, 200 );
        }
    } );
}

/**
 * Displays extraction results in organized categories
 * @param {Object} results - Object containing extracted data for each type
 */
function displayResults ( results )
{
    const resultsContainer = document.getElementById( 'extraction-results' );
    const typeNames = {
        email: 'Email Addresses',
        url: 'URLs',
        phone: 'Phone Numbers',
        creditCard: 'Credit Card Numbers',
        time: 'Time Formats',
        htmlTag: 'HTML Tags',
        hashtag: 'Hashtags',
        currency: 'Currency Amounts'
    };

    let html = '';
    let totalFound = 0;

    Object.keys( results ).forEach( type =>
    {
        if ( results[ type ].length > 0 )
        {
            totalFound += results[ type ].length;
            html += `
                <div class="result-category">
                    <h4>${ typeNames[ type ] } (${ results[ type ].length } found)</h4>
                    <div class="result-items">
                        ${ results[ type ].map( item => `<span class="result-item">${ escapeHtml( item ) }</span>` ).join( '' ) }
                    </div>
                </div>
            `;
        }
    } );

    if ( html === '' )
    {
        html = `
            <div class="result-category">
                <h4>No data found</h4>
                <p>Try entering some sample text with emails, URLs, phone numbers, etc.</p>
            </div>
        `;
    } else
    {
        // Add summary header
        html = `
            <div class="result-category" style="border-left-color: #28a745;">
                <h4>🎯 Extraction Complete - ${ totalFound } items found</h4>
                <p>Successfully extracted data from your text using advanced regular expressions.</p>
            </div>
        ` + html;
    }

    resultsContainer.innerHTML = html;
    resultsContainer.scrollIntoView( { behavior: 'smooth' } );
}

/**
 * Escapes HTML characters for safe display
 * @param {string} text - Text to escape
 * @returns {string} - HTML-escaped text
 */
function escapeHtml ( text )
{
    const div = document.createElement( 'div' );
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Loads sample data into the bulk text area
 */
function loadSampleData ()
{
    const sampleText = `Welcome to DataCorp Solutions! 

Contact Information:
- Primary email: support@datacorp.com
- Secondary email: admin@subdomain.datacorp.org
- Emergency contact: emergency.response@datacorp.co.uk

Phone Numbers:
- Main office: (555) 123-4567
- Support line: 555-987-6543
- Fax: 555.444.3333

Website Resources:
- Main site: https://www.datacorp.com
- Documentation: https://docs.datacorp.org/api
- Support portal: http://support.datacorp.net/help

Pricing Information:
- Basic plan: $29.99/month
- Professional: $199.99/month  
- Enterprise: $1,234.56/month
- Setup fee: $50

Schedule:
- Office hours: 9:00 AM to 5:30 PM
- Server maintenance: 2:30 AM daily
- Team meeting: 14:45 every Friday

HTML Code Examples:
<div class="container">
<p id="intro">Welcome to our service</p>
<img src="logo.png" alt="Company Logo">
<button class="btn-primary">Get Started</button>

Social Media:
Follow us with #DataCorp #TechSolutions #API2024 #WebDevelopment

Payment Methods:
We accept: 4532 1234 5678 9012, 5555-4444-3333-2222, and 378282246310005
American Express: 3782 822463 10005`;

    document.getElementById( 'bulk-text' ).value = sampleText;
}

/**
 * Creates and inserts sample data button
 */
function createSampleDataButton ()
{
    const sampleButton = document.createElement( 'button' );
    sampleButton.textContent = '📝 Load Sample Data';
    sampleButton.className = 'extract-btn';
    sampleButton.style.marginLeft = '10px';
    sampleButton.onclick = loadSampleData;

    const extractButton = document.querySelector( '.extract-btn' );
    if ( extractButton )
    {
        extractButton.parentNode.insertBefore( sampleButton, extractButton.nextSibling );
    }
}

/**
 * Clears all validation states
 */
function clearValidationStates ()
{
    const inputGroups = document.querySelectorAll( '.input-group' );
    inputGroups.forEach( group =>
    {
        group.className = 'input-group';
    } );

    const feedbacks = document.querySelectorAll( '.feedback' );
    feedbacks.forEach( feedback =>
    {
        feedback.textContent = '';
    } );
}

/**
 * Initializes the application
 */
function initializeApp ()
{
    console.log( '🚀 Data Extraction Validator initialized' );
}

    // Setup individual validators
    setupValidators();