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

const imageProxyURL = "https://cinescope-image-proxy.soheil-mirzaei1379.workers.dev"

function getProxiedImage(imageUrl) {
    if (!imageUrl) return ""

    return imageUrl.replace(
        "https://image.tmdb.org/t/p",
        imageProxyURL
    )
}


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

async function searchByTitle(title) {

    const params = new URLSearchParams({
        search_field: 'name',
        search_value: title,
        types: 'movie,tv'
    })

    const url = `${baseURL}search/?${params}`

    return getData(url)
}

async function getDetailByID(titleID) {

    const url = `${baseURL}title/${titleID}/details/`

    return getData(url)

}

async function getCast(titleID) {

    const url = `${baseURL}title/${titleID}/cast-crew/`

    return getData(url)

}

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

                <img src="${titleToRender.backdrop}" alt="${titleToRender.title} backdrop" class="absolute inset-0 h-full w-full object-cover">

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
                                src="${person.image || 'src/assets/images/default-avatar.webp'}"
                                alt="${person.full_name}"
                                class="aspect-square w-full rounded-xl object-cover"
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

                    <button class="flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-text-primary transition-colors hover:border-primary hover:bg-primary/10">
                        <i class="icon"></i>
                        Add to Watchlist
                    </button>

                </div>

            </div>`


    detailPanel.appendChild(panel)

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


const watchlist = document.getElementById('watchlist')
watchlist.addEventListener("click", async () => {

    const first = await dynamicTitles("gone girl")
    detailPanel.classList.remove("hidden")
    render()
})


const image = await getCelebrityImage("Aaron Paul")

console.log(image)