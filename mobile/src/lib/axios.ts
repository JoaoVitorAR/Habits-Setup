import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const defaultApiUrl = Platform.OS === 'android'
    ? 'http://10.0.2.2:3333'
    : 'http://localhost:3333';

export const api = axios.create({
    baseURL: Constants.expoConfig?.extra?.apiUrl ?? defaultApiUrl,
    timeout: 10000,
})
