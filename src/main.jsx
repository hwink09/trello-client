import { createRoot } from 'react-dom/client'
import App from '~/App.jsx'

import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import { ThemeProvider } from '@mui/material/styles'
import theme from '~/theme'

import { ToastContainer } from 'react-toastify'

// Cấu hình MUI Dialog
import { ConfirmProvider } from 'material-ui-confirm'
// Cấu hình Redux Store
import { Provider } from 'react-redux'
import { store } from '~/redux/store'
// Cấu hình React-router-dom với BrowserRouter
import { BrowserRouter } from 'react-router-dom'
// Cấu hình Redux Persist
import { PersistGate } from 'redux-persist/integration/react'
import { persistStore } from 'redux-persist'
import { setUnauthorizedHandler } from '~/utils/authorizeAxios'
import { logoutUserAPI } from '~/redux/user/userSlice'

// Wire the interceptor at startup to keep the HTTP client independent of Redux.
setUnauthorizedHandler(() => store.dispatch(logoutUserAPI(false)))
const persistor = persistStore(store)

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    {/* Wait for the saved user before evaluating protected routes. */}
    <PersistGate persistor={persistor}>
      <BrowserRouter basename="/">
        <ThemeProvider theme={theme} forceThemeRerender>
          <ConfirmProvider
            defaultOptions={{
              allowClose: false,
              dialogProps: { maxWidth: 'xs' },
              buttonOrder: ['confirm', 'cancel'],
              cancellationButtonProps: { color: 'inherit' },
              confirmationButtonProps: {
                color: 'secondary',
                variant: 'outlined',
              },
            }}
          >
            <GlobalStyles
              styles={{
                a: {
                  textDecoration: 'none',
                },
              }}
            />
            <CssBaseline />
            <App />
            <ToastContainer position="bottom-right" theme="colored" />
          </ConfirmProvider>
        </ThemeProvider>
      </BrowserRouter>
    </PersistGate>
  </Provider>,
)

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// InjectStore: khi cần sử dụng biến redux ở các file ngoài phạm vi component
