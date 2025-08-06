require('dotenv').config();
const express = require('express');
const http = require('http');
const SpotifyWebApi = require('spotify-web-api-node');
const app = express();
const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: '*' } });

app.use(express.static('public'));

const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  redirectUri: process.env.REDIRECT_URI || 'http://localhost:3000/callback'
});

// Ruta para logearse con Spotify
app.get('/login', (req, res) => {
  const scopes = ['user-read-playback-state', 'user-modify-playback-state'];
  res.redirect(spotifyApi.createAuthorizeURL(scopes));
});

// Callback después del login
app.get('/callback', async (req, res) => {
  const { code } = req.query;
  const data = await spotifyApi.authorizationCodeGrant(code);
  spotifyApi.setAccessToken(data.body.access_token);
  res.redirect('/?token=' + data.body.access_token);
});

// Socket para sincronizar
io.on('connection', socket => {
  socket.on('sync', data => socket.broadcast.emit('sync', data));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 FeedNine en puerto ${PORT}`));