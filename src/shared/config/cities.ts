export interface City {
  gcId: number
  name: string
}

export const CITIES: City[] = [
  { gcId: 77, name: 'Москва' },
  { gcId: 78, name: 'Санкт-Петербург' },
  { gcId: 59, name: 'Пермь' },
  { gcId: 66, name: 'Екатеринбург' },
  { gcId: 16, name: 'Казань' },
  { gcId: 52, name: 'Нижний Новгород' },
  { gcId: 74, name: 'Челябинск' },
  { gcId: 63, name: 'Самара' },
  { gcId: 61, name: 'Ростов-на-Дону' },
  { gcId: 23, name: 'Краснодар' },
  { gcId: 54, name: 'Новосибирск' },
  { gcId: 36, name: 'Воронеж' },
  { gcId: 2, name: 'Уфа' },
  { gcId: 34, name: 'Волгоград' },
]

export const CITY_NAMES = CITIES.map((city) => city.name)
