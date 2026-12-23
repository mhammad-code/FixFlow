// Send requests through the same-origin API proxy with cookie credentials.
import axios from 'axios'

export default axios.create({ baseURL: '/api', withCredentials: true, timeout: 12000 })
