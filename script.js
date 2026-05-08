document.getElementById('start-btn').addEventListener('click', async () => {
    const input = document.getElementById('topic-input').value;
    if (!input.trim()) {
        alert("Please enter at least one topic.");
        return;
    }

    // Show loading text
    document.getElementById('loading-text').style.display = 'block';
    document.getElementById('start-btn').style.display = 'none';

    // Split input into array of topics
    const topics = input.split(',').map(t => t.trim()).filter(t => t);
    
    let allArticles = [];

    // Fetch articles for each topic
    for (const topic of topics) {
        const articles = await fetchWikiData(topic);
        allArticles = allArticles.concat(articles);
    }

    // Shuffle the articles so topics are mixed
    allArticles = allArticles.sort(() => Math.random() - 0.5);

    if (allArticles.length === 0) {
        alert("Couldn't find facts for those topics. Try something else!");
        document.getElementById('loading-text').style.display = 'none';
        document.getElementById('start-btn').style.display = 'block';
        return;
    }

    renderFeed(allArticles);
});

// Function to fetch data from Wikipedia API
async function fetchWikiData(topic) {
    // Wikipedia API parameters:
    // generator=search: Search for the topic
    // prop=extracts|pageimages: Get text summary and images
    // exchars=350: Limit text to ~350 characters for the "Inshorts" feel
    // pithumbsize=800: Get high-res images
    const endpoint = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(topic)}&gsrlimit=5&prop=extracts|pageimages&exintro=1&explaintext=1&exchars=350&pithumbsize=800&format=json&origin=*`;
    
    try {
        const response = await fetch(endpoint);
        const data = await response.json();
        
        if (!data.query || !data.query.pages) return [];
        
        // Convert the pages object into an array and filter out pages with no text
        return Object.values(data.query.pages).filter(page => page.extract);
    } catch (error) {
        console.error("Error fetching Wikipedia data:", error);
        return [];
    }
}

// Function to create HTML cards and inject them into the DOM
function renderFeed(articles) {
    const feedContainer = document.getElementById('feed-container');
    feedContainer.innerHTML = ''; // Clear previous

    articles.forEach(article => {
        // Check if article has an image, otherwise use a placeholder or gradient
        const imageUrl = article.thumbnail ? article.thumbnail.source : 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=800&auto=format&fit=crop';
        
        const articleUrl = `https://en.wikipedia.org/?curid=${article.pageid}`;

        const cardHTML = `
            <div class="card">
                <div class="card-image" style="background-image: url('${imageUrl}')"></div>
                <div class="card-content">
                    <h2 class="card-title">${article.title}</h2>
                    <p class="card-snippet">${article.extract}...</p>
                    <div class="card-footer">
                        Swipe up for next fact • <a href="${articleUrl}" target="_blank">Tap to read full article on Wikipedia</a>
                    </div>
                </div>
            </div>
        `;
        
        feedContainer.insertAdjacentHTML('beforeend', cardHTML);
    });

    // Hide setup screen, show feed screen
    document.getElementById('setup-screen').style.display = 'none';
    document.getElementById('feed-screen').style.display = 'block';
}