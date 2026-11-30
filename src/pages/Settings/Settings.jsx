import AppBar from '~/components/AppBar/AppBar'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import SecurityIcon from '@mui/icons-material/Security'
import PersonIcon from '@mui/icons-material/Person'
import { Link, useLocation } from 'react-router-dom'
import AccountTab from './AccountTab'
import SecurityTab from './SecurityTab'

// Khai báo đống tabs ra biến const để dùng lại cho gọn
const TABS = {
  ACCOUNT: 'account',
  SECURITY: 'security',
}

function Settings() {
  const location = useLocation()
  const activeTab = location.pathname.includes(TABS.SECURITY) ? TABS.SECURITY : TABS.ACCOUNT

  return (
    <Container disableGutters maxWidth={false}>
      <AppBar />
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} aria-label="Settings">
          <Tab
            id="settings-account-tab"
            aria-controls="settings-account-panel"
            label="Account"
            value={TABS.ACCOUNT}
            icon={<PersonIcon />}
            iconPosition="start"
            component={Link}
            to="/settings/account"
          />
          <Tab
            id="settings-security-tab"
            aria-controls="settings-security-panel"
            label="Security"
            value={TABS.SECURITY}
            icon={<SecurityIcon />}
            iconPosition="start"
            component={Link}
            to="/settings/security"
          />
        </Tabs>
      </Box>
      <Box
        role="tabpanel"
        id="settings-account-panel"
        aria-labelledby="settings-account-tab"
        hidden={activeTab !== TABS.ACCOUNT}
        sx={{ p: 3 }}
      >
        {activeTab === TABS.ACCOUNT && <AccountTab />}
      </Box>
      <Box
        role="tabpanel"
        id="settings-security-panel"
        aria-labelledby="settings-security-tab"
        hidden={activeTab !== TABS.SECURITY}
        sx={{ p: 3 }}
      >
        {activeTab === TABS.SECURITY && <SecurityTab />}
      </Box>
    </Container>
  )
}

export default Settings
