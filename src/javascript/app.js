// ------- SWIPER SLIDER ------- //
import Swiper from 'swiper'
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'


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

async function getTitleDetailByID(titleID) {

    const url = `${baseURL}title/${titleID}/details/`

    return getData(url)

}

async function getTitleCast(titleID) {

    const url = `${baseURL}title/${titleID}/cast-crew/`

    return getData(url)

}

const titleSearchResults = await searchByTitle("breaking bad")
const titleID = titleSearchResults.title_results[0].id

const cast = await getTitleCast(titleID)
const topCasts = cast.filter(person => person.type === "Cast").slice(0, 5)

