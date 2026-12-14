import {
  Avatar,
  Box,
  Divider,
  Stack,
  Typography
} from '@mui/material';

import {
  DashboardRounded,
  ConfirmationNumberRounded,
  PeopleAltRounded,
  InsightsRounded,
  SettingsRounded
} from '@mui/icons-material';

type Section = 'Dashboard' | 'Solicitações' | 'Usuários' | 'Relatórios' | 'Configurações';

type SidebarProps = {
  activeSection: string;
  onSectionChange: (section: string) => void;
  onClose: () => void;
};

export default function Sidebar({
  activeSection,
  onSectionChange,
  onClose
}: SidebarProps) {
  const items = [
    { label: 'Dashboard', icon: <DashboardRounded /> },
    { label: 'Solicitações', icon: <ConfirmationNumberRounded /> },
    { label: 'Usuários', icon: <PeopleAltRounded /> },
    { label: 'Relatórios', icon: <InsightsRounded /> },
    { label: 'Configurações', icon: <SettingsRounded /> }
  ];

  const navigate = (section: Section) => {
    onSectionChange(section);
    onClose();
  };

  return (
    <Box className="sidebar">
      <Box className="brand">
        <Box className="brand-icon">L</Box>
        <Box>
          <Typography className="brand-name">lyadesck</Typography>
          <Typography className="brand-caption">WORKSPACE</Typography>
        </Box>
      </Box>

      <Typography className="nav-caption">MENU PRINCIPAL</Typography>

      <Stack spacing={0.8}>
        {items.map(item => (
          <Box
            key={item.label}
            className={`nav-item ${activeSection === item.label ? 'active' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => navigate(item.label as Section)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                navigate(item.label as Section);
              }
            }}
          >
            {item.icon}
            <Typography>{item.label}</Typography>
          </Box>
        ))}
      </Stack>

      <Box className="sidebar-bottom">
        <Box className="support-card">
          <Typography fontWeight={700} fontSize={13}>
            Precisa de ajuda?
          </Typography>
          <Typography fontSize={11} color="text.secondary" mt={0.7}>
            Organize suas solicitações em um só lugar.
          </Typography>
        </Box>

        <Divider sx={{ my: 2, borderColor: '#293447' }} />

        <Stack direction="row" alignItems="center" spacing={1.2}>
          <Avatar sx={{ bgcolor: '#315b88', width: 36, height: 36 }}>
            FR
          </Avatar>
          <Box>
            <Typography fontSize={12} fontWeight={700}>
              Administrador
            </Typography>
            <Typography fontSize={10} color="#9ba8ba">
              Workspace
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
