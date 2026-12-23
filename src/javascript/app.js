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

// const baseURL = "https://cinescope-api-proxy.soheil-mirzaei1379.workers.dev/"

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


async function getArray(name, id = "") {

    // ------- Getting the ID of the movie
    let titleSearchResults

    if (id === "") {
        titleSearchResults = await searchByTitle(name)
        id = titleSearchResults.title_results[0].id
    }


    // ------- Getting the details of the movie
    const titleDetail = await getDetailByID(id)
    const cast = await getCast(id)
    const topCasts = cast.filter(val => val.type === "Cast").slice(0, 5)

    const finalResult = {
        // Basic information
        id: titleDetail.id,
        title: titleDetail.title,
        originalTitle: titleDetail.original_title,
        type: titleDetail.type,
        year: titleDetail.year,
        releaseDate: titleDetail.release_date,
        endYear: titleDetail.end_year,

        // Images
        poster: titleDetail.poster,
        posterLarge: titleDetail.posterLarge,
        backdrop: titleDetail.backdrop,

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



// const first = await getArray("Oppenheimer")

// console.log(first)

// const oppenheimer = titles.find(title => title.title === 'The Last of Us')

// console.log(oppenheimer)
// console.log(oppenheimer.poster)

// const testImage = document.createElement('img')

// testImage.src = oppenheimer.backdrop
// testImage.alt = oppenheimer.title

// testImage.className = 'w-64 rounded-xl'

// document.body.append(testImage)
