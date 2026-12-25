// ------- SWIPER SLIDER ------- //
import Swiper from 'swiper'
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'

import titles from '../data/titles.json'

const heroSwiper = new Swiper('.hero-swiper', {
    modules: [Pagination, Autoplay, EffectFade],

    effect: 'fade',
    fadeEffect: {
        crossFade: true
    },

    loop: true,

    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
    },

    pagination: {
        el: '.swiper-pagination',
        clickable: true
    },

    autoplay: {
        delay: 5000,
        disableOnInteraction: false
    },

    speed: 800
})

const leftIMG = document.getElementById("leftIMG")
const rightIMG = document.getElementById("rightIMG")

leftIMG.addEventListener("click", () => {
    heroSwiper.slidePrev()
})

rightIMG.addEventListener("click", () => {
    heroSwiper.slideNext()
})

// ------- API CONNECTION ------- //
async function getData(url, options = {}) {

    const response = await fetch(url, options)

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`)
    }

    return await response.json()

}

const baseURL = "https://cinescope-api-proxy.soheil-mirzaei1379.workers.dev/"


// ------- Fetching the image via proxy ------- //
const imageProxyURL = "https://cinescope-image-proxy.soheil-mirzaei1379.workers.dev"
function getProxiedImage(imageUrl) {
    if (!imageUrl) return ""

    return imageUrl.replace(
        "https://image.tmdb.org/t/p",
        imageProxyURL
    )
}

// ------- Fetching celebrity images ------- //
async function getCelebrityImage(name) {

    const params = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: `${name} filetype:bitmap`,
        gsrnamespace: "6",
        gsrlimit: "5",
        prop: "imageinfo",
        iiprop: "url",
        iiurlwidth: "185",
        format: "json",
        origin: "*"
    })

    const url = `https://commons.wikimedia.org/w/api.php?${params}`

    const response = await fetch(url, {
        headers: {
            "Api-User-Agent": "CineScope/1.0 (movie discovery portfolio)"
        }
    })

    if (!response.ok) {
        throw new Error(`Wikimedia Error: ${response.status}`)
    }

    const data = await response.json()

    const images = Object.values(data.query?.pages || {})

    if (!images.length) return ""

    return images[0].imageinfo?.[0]?.thumburl || ""
}

// ------- Search movies by title ------- //
async function searchByTitle(title) {

    const params = new URLSearchParams({
        search_field: 'name',
        search_value: title,
        types: 'movie,tv'
    })

    const url = `${baseURL}search/?${params}`

    return getData(url)
}

// ------- Fetching movies details ------- //
async function getDetailByID(titleID) {

    const url = `${baseURL}title/${titleID}/details/`

    return getData(url)

}

// ------- Fetching casts ------- //
async function getCast(titleID) {

    const url = `${baseURL}title/${titleID}/cast-crew/`

    return getData(url)

}

// ------- Dynamic search ------- //
let finalResult
async function dynamicTitles(name, id = "") {

    // ------- Fetching the ID of the movie
    let titleSearchResults

    if (id === "") {
        titleSearchResults = await searchByTitle(name)
        id = titleSearchResults.title_results[0].id
    }


    // ------- Fetching the details of the movie
    const titleDetail = await getDetailByID(id)
    const cast = await getCast(id)

    const topCasts = await Promise.all(
        cast.filter(person => person.type === "Cast").slice(0, 5).map(async person => ({
            ...person,
            image: await getCelebrityImage(person.full_name)
        }))
    )


    finalResult = {
        // Basic information
        id: titleDetail.id,
        title: titleDetail.title,
        originalTitle: titleDetail.original_title,
        type: titleDetail.type,
        year: titleDetail.year,
        releaseDate: titleDetail.release_date,
        endYear: titleDetail.end_year,

        // Images
        poster: getProxiedImage(titleDetail.poster),
        posterLarge: getProxiedImage(titleDetail.posterLarge),
        backdrop: getProxiedImage(titleDetail.backdrop),

        // Ratings
        userRating: titleDetail.user_rating,
        criticScore: titleDetail.critic_score,
        usRating: titleDetail.us_rating,
        contentRatings: titleDetail.content_ratings,

        // Description
        overview: titleDetail.plot_overview,
        reviewSummary: titleDetail.review_summary,
        recommendation: titleDetail.will_you_like_this,

        // Categories
        genres: titleDetail.genre_names,
        originalLanguage: titleDetail.original_language,

        // Additional information
        runtime: titleDetail.runtime_minutes,
        trailer: titleDetail.trailer,
        trailerThumbnail: titleDetail.trailer_thumbnail,
        network: titleDetail.network_names,

        // Popularity
        popularity: titleDetail.popularity_percentile,

        // Cast
        cast: topCasts
    }

    return finalResult
}

function getAssetPath(path) {

    if (!path) return ""

    if (/^(https?:|data:|blob:)/.test(path)) {
        return path
    }

    return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`
}

// ------- Rendering static titles ------- //
const heroSlides = document.querySelectorAll(".swiper-slide button")
const detailPanel = document.getElementById("detailPanel")
let staticTitle

heroSlides.forEach((val) => {

    val.addEventListener("click", function (e) {
        const id = +e.target.getAttribute("data-titleId")
        detailPanel.classList.remove("hidden")
        staticTitle = titles.find(item => item.id === id)
        render()
    })

})

const trendingCards = document.querySelectorAll('#trendingParent>div')
trendingCards.forEach((val) => {
    val.addEventListener("click", function (e) {
        const id = +e.currentTarget.getAttribute("data-titleId")
        detailPanel.classList.remove("hidden")
        staticTitle = titles.find(item => item.id === id)
        render()
    })
})

const oppen = document.querySelectorAll('.oppen')
oppen.forEach((val) => {
    val.addEventListener("click", function (e) {
        const id = +e.target.closest("section").getAttribute("data-titleId")
        detailPanel.classList.remove("hidden")
        staticTitle = titles.find(item => item.id === id)
        render()
    })
})

// ------- RENDER DETAIL PANEL ------- //
let titleToRender

function render() {

    if (staticTitle) {
        titleToRender = staticTitle
    } else {
        titleToRender = finalResult
    }

    let panel = document.createElement("div")
    panel.className = "relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl"
    panel.innerHTML = `

            <!-- Close Button -->
            <button id="closeDetailPanel" class="absolute top-4 right-4 cursor-pointer duration-400 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-primary">
                <i class="icon"></i>
            </button>

            <!-- Backdrop -->
            <div class="relative h-64 sm:h-80 lg:h-100 overflow-hidden">

                <img src="${getAssetPath(titleToRender.backdrop)}" alt="${titleToRender.title} backdrop" class="absolute inset-0 h-full w-full object-cover">

                <div class="absolute inset-0 bg-linear-to-t from-card via-card/40 to-transparent"></div>

                <!-- Title over backdrop -->
                <div class="absolute bottom-5 left-5 right-5 sm:left-8 sm:right-8">
                    <span class="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                        ${titleToRender.type}
                    </span>

                    <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
                        ${titleToRender.title}
                    </h2>
                </div>

            </div>

            <!-- Content -->
            <div class="relative -mt-2 px-5 pb-8 sm:px-8">

                <!-- Main Information -->
                <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-text-secondary">

                    <span class="flex items-center gap-1 text-text-primary font-semibold">
                        <i class="icon text-yellow-400"></i>
                        ${titleToRender.userRating}/10
                    </span>

                    <span>${titleToRender.year}</span>
                    ${titleToRender.runtime ? `<span>${titleToRender.runtime} min</span>` : ''}
                    <span class="rounded border border-border px-2 py-0.5">${titleToRender.usRating}</span>

                </div>

                <!-- Genres -->
                <div class="mt-4 flex flex-wrap gap-2">
                    ${titleToRender.genres.map(genre => `
                    <span class="rounded-full bg-secondary px-3 py-1 text-xs text-text-secondary">${genre}</span>`).join("")}
                </div>

                <!-- Overview -->
                <div class="mt-7">
                    <h3 class="mb-3 text-xl font-semibold text-text-primary">Overview</h3>

                    <p class="max-w-3xl text-sm leading-7 text-text-secondary">${titleToRender.overview}</p>
                </div>

                <!-- Cast -->
                <div class="mt-8">
                    <h3 class="mb-4 text-xl font-semibold text-text-primary">Top Cast</h3>
                                    
                    <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                                    
                        ${titleToRender.cast.map(person => `
                            <div class="flex flex-col gap-2">
                        
                                <img
                                    src="${getAssetPath(person.image || 'images/default-avatar.webp')}"
                                    alt="${person.full_name}"
                                    class="aspect-square w-full rounded-xl object-cover"
                                    loading="lazy"
                                >
                        
                                <span class="text-sm font-semibold text-text-primary">
                                    ${person.full_name}
                                </span>
                        
                                <span class="text-xs text-text-muted">
                                    ${person.role}
                                </span>
                        
                            </div>
                        `).join("")}
                        
                    </div>
                </div>

                <!-- Actions -->
                <div class="mt-8 flex flex-wrap gap-3">

                    <a href="https://www.youtube.com/watch?v=uYPbbksJxIg" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover">
                        <i class="icon"></i>
                        Watch Trailer
                    </a>

                    <button data-title-id-render="${titleToRender.id}" class="flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-text-primary transition-colors hover:border-primary hover:bg-primary/10">
                        <i class="icon"></i>
                        Add to Watchlist
                    </button>

                </div>

                </div>`

    detailPanel.appendChild(panel)

    // ------- Add to watch list
    const addToWatchlistBtn = panel.querySelector("[data-title-id-render]")
    addToWatchlistBtn.addEventListener("click", () => {

        const watchlist = JSON.parse(localStorage.getItem("watchlist")) || []

        const alreadyAdded = watchlist.some(
            item => item.id === titleToRender.id
        )

        if (alreadyAdded) {
            showToast("This title is already in your watchlist.", "info")
            return
        }

        watchlist.push(titleToRender)

        localStorage.setItem("watchlist", JSON.stringify(watchlist))

        renderWatchlist()

        showToast("Added to your watchlist!", "success")

        addToWatchlistBtn.innerHTML = `
        <i class="icon"></i>
        Added to Watchlist`
    })


    // ------- CLOSING THE DETAIL PANEL
    detailPanel.addEventListener("click", (e) => {
        if (e.target === detailPanel) {
            panel.remove()
            detailPanel.classList.add("hidden")
            staticTitle = ""

        }
    })

    const closeDetailPanel = document.getElementById("closeDetailPanel")
    closeDetailPanel.addEventListener("click", () => {
        panel.remove()
        detailPanel.classList.add("hidden")
        staticTitle = ""
    })


}

// ------- Search Engine ------- //
const globalSearch = document.getElementById('globalSearch')
const searchResults = document.getElementById('searchResults')
let searchTimeout
let latestSearch = 0

globalSearch.addEventListener("input", () => {
    const searchedTitle = globalSearch.value.trim()

    clearTimeout(searchTimeout)

    if (searchedTitle.length < 3) {
        searchResults.innerHTML = ""
        searchResults.classList.add("hidden")
        return
    }

    searchTimeout = setTimeout(async () => {

        const currentSearch = ++latestSearch

        try {
            searchResults.innerHTML = `
            <p class=" p-4 text-sm text-text-muted">Searching...</p>`

            searchResults.classList.remove("hidden")

            const data = await searchByTitle(searchedTitle)

            if (currentSearch !== latestSearch) return

            const results = data.title_results || []

            if (results.length === 0) {
                searchResults.innerHTML = `
                    <p class="p-4 text-sm text-text-muted">No titles found.</p>`
                return
            }

            // Render results
            searchResults.innerHTML = ""

            results.forEach((result) => {

                const titleName = result.name || result.title || "Unknown title"
                const posterURL = result.image_url || result.poster || ""

                // Result button
                const resultButton = document.createElement("button")

                resultButton.className = ` group flex w-full items-center gap-4 rounded-xl p-3 text-left transition-all duration-200 hover:bg-white/5 hover:ring-1 hover:ring-primary/40 active:scale-[0.99]`

                // Movie / TV icon
                const posterWrapper = document.createElement("div")

                posterWrapper.className = `
                flex h-[52px] w-[52px] shrink-0 items-center justify-center
                rounded-xl border border-primary/20 bg-primary/10
                text-primary-light transition-colors duration-200
                group-hover:bg-primary/20`

                posterWrapper.innerHTML = `
                <svg
                    class="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    viewBox="0 0 24 24"
                >
                    <rect x="3" y="4" width="18" height="16" rx="2"/>
                    <path d="M7 4v4m0 8v4M17 4v4m0 8v4M3 8h18M3 16h18"/>
                </svg>`

                // Title and metadata
                const titleInfo = document.createElement("div")
                titleInfo.className = "flex min-w-0 flex-1 flex-col gap-2"

                const title = document.createElement("span")
                title.className = `truncate text-sm font-bold text-text-primary transition-colors group-hover:text-primary-light`
                title.textContent = titleName

                const metadata = document.createElement("div")
                metadata.className = "flex flex-wrap items-center gap-2"

                const year = document.createElement("span")
                year.className = "text-xs text-text-muted"
                year.textContent = result.year || "Unknown year"

                const separator = document.createElement("span")
                separator.className = "text-xs text-text-muted"
                separator.textContent = "•"

                const type = document.createElement("span")
                type.className = ` rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-light`
                type.textContent = (result.type || "Title").replaceAll("_", " ")

                metadata.append(year, separator, type)
                titleInfo.append(title, metadata)

                // Arrow icon
                const arrow = document.createElement("span")
                arrow.innerHTML = `
                    <svg class="h-5 w-5 text-text-muted transition-all
                                group-hover:translate-x-1 group-hover:text-primary-light"
                         fill="none" stroke="currentColor" stroke-width="2"
                         viewBox="0 0 24 24">
                        <path stroke-linecap="round"
                              stroke-linejoin="round"
                              d="M5 12h14m-7-7 7 7-7 7"/>
                    </svg>`

                resultButton.append(posterWrapper, titleInfo, arrow)

                // Open selected title
                resultButton.addEventListener("click", async () => {

                    searchResults.classList.add("hidden")
                    globalSearch.value = titleName

                    loading()

                    try {
                        staticTitle = null

                        finalResult = await dynamicTitles(titleName, result.id)

                        detailPanel.classList.remove("hidden")
                        render()

                    } catch (error) {
                        console.error("Unable to load title:", error)

                        showToast("Couldn't load title details. Please try again.", "error")

                    } finally {
                        clearLoading()
                    }
                })

                searchResults.append(resultButton)
            })


        } catch (error) {
            if (currentSearch !== latestSearch) return

            console.error("Search failed:", error)

            searchResults.innerHTML = `
                <p class="p-4 text-sm text-red-400">Something went wrong. Please try again.</p>`
        }

    }, 1000)
})

// ------- WATCHLIST ------- //
const watchlistPlaceholder = document.getElementById('watchlistPlaceholder')
const watchlistEmptyState = document.getElementById('watchlistEmptyState')

function renderWatchlist() {

    const watchlist = JSON.parse(localStorage.getItem("watchlist")) || []

    watchlistPlaceholder.innerHTML = ""

    // Empty state
    if (watchlist.length === 0) {
        watchlistEmptyState.classList.remove("hidden")
        return
    }

    watchlistEmptyState.classList.add("hidden")

    // Render each title
    watchlist.forEach((title) => {

        const card = document.createElement("div")

        card.className = `
            group relative overflow-hidden rounded-xl border
            border-border bg-card transition-all duration-300
            hover:-translate-y-1 hover:border-primary/60
            hover:shadow-lg hover:shadow-primary/10
        `

        card.innerHTML = `
            <!-- Poster -->
            <div class="relative aspect-2/3 overflow-hidden">

                <img
                    src="${title.poster || 'src/assets/images/default-poster.webp'}"
                    alt="${title.title} poster"
                    class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                >

                <!-- Remove button -->
                <button
                    class="remove-watchlist absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition-all duration-300 hover:bg-red-500 group-hover:opacity-100"
                    title="Remove from watchlist"
                    data-id="${title.id}"
                >
                    <i class="icon"></i>
                </button>

                <!-- Rating -->
                ${title.userRating ? `
                    <div class="absolute bottom-2 left-2 flex items-center gap-1 text-sm font-semibold text-white">
                        <i class="icon text-yellow-400"></i>
                        ${title.userRating}
                    </div>
                ` : ""}

                <!-- Gradient -->
                <div class="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 to-transparent"></div>
            </div>

            <!-- Details -->
            <div class="p-3">
                <h5 class="truncate font-semibold text-text-primary">
                    ${title.title}
                </h5>

                <span class="text-xs text-text-muted">
                    ${title.year || "Unknown year"} · ${(title.genres || []).slice(0, 2).join(", ")}
                </span>
            </div>
        `

        // Open detail panel when clicking the card
        card.addEventListener("click", async (e) => {

            if (e.target.closest(".remove-watchlist")) return

            loading()

            try {
                staticTitle = null
                finalResult = await dynamicTitles(title.title, title.id)

                detailPanel.classList.remove("hidden")
                render()

            } catch (error) {
                console.error("Unable to load title:", error)
            } finally {
                clearLoading()
            }

        })

        // Remove title
        card.querySelector(".remove-watchlist").addEventListener("click", (e) => {

            e.stopPropagation()

            const id = Number(e.currentTarget.dataset.id)

            const updatedWatchlist = watchlist.filter(
                item => item.id !== id
            )

            localStorage.setItem("watchlist", JSON.stringify(updatedWatchlist))

            renderWatchlist()

            showToast("Removed from your watchlist.", "success")
        })

        watchlistPlaceholder.append(card)
    })
}

// ------- TOAST ------- //
const toastContainer = document.getElementById("toastContainer")
function showToast(message, type = "success") {

    const toast = document.createElement("div")

    const icons = {
        success: "",
        error: "",
        info: ""
    }

    const colors = {
        success: "border-green-500/30 bg-green-500/10 text-green-400",
        error: "border-red-500/30 bg-red-500/10 text-red-400",
        info: "border-primary/30 bg-primary/10 text-primary-light"
    }

    toast.className = ` flex items-center gap-3 min-w-[280px] max-w-sm rounded-xl border px-4 py-3 shadow-xl backdrop-blur-xl animate-toast-in ${colors[type] || colors.success}`

    toast.innerHTML = `
        <i class="icon text-lg">${icons[type] || icons.success}</i>
        <span class="text-sm font-medium text-text-primary">${message}</span>`

    toastContainer.append(toast)

    setTimeout(() => {
        toast.classList.add("animate-toast-out")

        toast.addEventListener("animationend", () => {
            toast.remove()
        }, { once: true })

    }, 3000)
}

// ------- LOADING ------- //
const loadingContainer = document.getElementById('loadingContainer')
let loadMessage

function loading() {
    loadingContainer.classList.remove("hidden")
    loadingContainer.classList.add("flex")
}

function clearLoading() {
    loadingContainer.classList.add("hidden")
    loadingContainer.classList.remove("flex")
}

renderWatchlist()