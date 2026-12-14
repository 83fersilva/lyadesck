import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Toolbar,
  Typography
} from '@mui/material';

import {
  MenuRounded,
  NotificationsNoneRounded
} from '@mui/icons-material';

type HeaderProps = {
  title: string;
  onToggleMobileMenu: () => void;
};

export default function Header({ title, onToggleMobileMenu }: HeaderProps) {
  return (
<AppBar
          position="static"
          elevation={0}
          className="topbar"
        >
          <Toolbar className="toolbar">

            <IconButton
              className="mobile-toggle"
              onClick={onToggleMobileMenu}
            >
              <MenuRounded />
            </IconButton>

            <Box>
              <Typography className="breadcrumb">
                Workspace / Gestão
              </Typography>

              <Typography className="topbar-title">
                {title}
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }} />

            <IconButton aria-label="Notificações">
              <NotificationsNoneRounded />
            </IconButton>

            <Avatar
              sx={{
                bgcolor: '#315b88',
                width: 36,
                height: 36,
                ml: 1
              }}
            >
              FR
            </Avatar>

          </Toolbar>
        </AppBar>
  );
}
