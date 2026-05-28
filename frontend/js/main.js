const socket = io('https://game-production-0949.up.railway.app');
const API_BASE = 'https://game-production-0949.up.railway.app/api';
const ADMIN_WHATSAPP = '9779806840014';
let currentUser = null;
let currentBet = null;

// Utility function to generate unique reference code
function generateRefCode() {
  const prefix = 'DEP';
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${random}`;
}

function closeAlert() {
  document.getElementById('alertBar').style.display = 'none';
}

function toggleMobileNav() {
  document.body.classList.toggle('nav-open');
  document.body.classList.remove('sidebar-open');
}

function toggleSidebar() {
  document.body.classList.toggle('sidebar-open');
  document.body.classList.remove('nav-open');
}

function closeResponsivePanels() {
  document.body.classList.remove('nav-open', 'sidebar-open');
}

function openLoginModal() {
  document.getElementById('loginModal').style.display = 'flex';
}

function closeLoginModal() {
  document.getElementById('loginModal').style.display = 'none';
}

function openRegisterModal() {
  document.getElementById('loginModal').style.display = 'flex';
}

let currentDepositRef = '';

function openWhatsAppModal() {
  if (!currentUser) {
    alert('Please login first!');
    openLoginModal();
    return;
  }
  currentDepositRef = generateRefCode();
  document.getElementById('depositRefCode').textContent = currentDepositRef;
  document.getElementById('whatsappModal').style.display = 'flex';
}

function closeWhatsAppModal() {
  document.getElementById('whatsappModal').style.display = 'none';
}

function openBetSlipModal() {
  document.getElementById('betSlipModal').style.display = 'flex';
}

function closeBetSlipModal() {
  document.getElementById('betSlipModal').style.display = 'none';
}

async function createDepositRequest() {
  const amount = parseFloat(document.getElementById('depositAmount').value);
  if (!amount || amount <= 0) {
    alert('Please enter a valid amount!');
    return;
  }
  
  try {
    const res = await fetch(`${API_BASE}/user/deposit-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ 
        amount,
        utr_number: currentDepositRef
      })
    });
    const data = await res.json();
    if (data.transaction) {
      alert('Deposit request created! Now message admin on WhatsApp!');
    }
  } catch (err) {
    console.error(err);
    alert('Failed to create deposit request');
  }
}

async function demoDeposit() {
  if (!currentUser) {
    alert('Please login first!');
    openLoginModal();
    return;
  }
  const amount = parseFloat(document.getElementById('depositAmount').value) || 1000;
  
  try {
    const res = await fetch(`${API_BASE}/user/demo-deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ amount })
    });
    const data = await res.json();
    if (data.user) {
      currentUser = data.user;
      updateWalletBalance();
      alert(`Demo deposit of ₹${amount} successful!`);
    }
  } catch (err) {
    console.error(err);
    alert('Demo deposit failed');
  }
}

function openWhatsApp() {
  const amount = document.getElementById('depositAmount').value || 100;
  const refCode = document.getElementById('depositRefCode').textContent;
  const message = encodeURIComponent(
    `Hello! I want to deposit ₹${amount}\nReference Code: ${refCode}\nUser ID: ${currentUser._id}`
  );
  window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${message}`, '_blank');
}

async function demoLogin() {
  try {
    const res = await fetch(`${API_BASE}/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await res.json();
    if (data.token && data.user) {
      localStorage.setItem('token', data.token);
      currentUser = data.user;
      updateUIForLoggedInUser();
      setupWalletListener();
      closeLoginModal();
      alert('Demo login successful! You got ₹50,000 in your wallet!');
    }
  } catch (err) {
    console.error(err);
    alert('Demo login failed');
  }
}

async function sendLoginOtp() {
  const phone = document.getElementById('loginPhone').value;
  if (!phone) return;
  try {
    const res = await fetch(`${API_BASE}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    alert('OTP sent! Use 123456 for demo');
  } catch (err) {
    console.error(err);
    alert('Error sending OTP');
  }
}

async function loginUser(phone, otp) {
  try {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp })
    });
    const data = await res.json();
    if (data.token && data.user) {
      localStorage.setItem('token', data.token);
      currentUser = data.user;
      updateUIForLoggedInUser();
      setupWalletListener();
      closeLoginModal();
      alert('Logged in successfully!');
    }
  } catch (err) {
    console.error(err);
    alert('Login failed');
  }
}

function logout() {
  localStorage.removeItem('token');
  currentUser = null;
  updateUIForLoggedOutUser();
  closeResponsivePanels();
}

function updateUIForLoggedInUser() {
  document.getElementById('loginBtn').style.display = 'none';
  document.getElementById('registerBtn').style.display = 'none';
  document.getElementById('demoLoginBtn').style.display = 'none';
  document.getElementById('logoutBtn').style.display = 'block';
  updateWalletBalance();
}

function updateUIForLoggedOutUser() {
  document.getElementById('loginBtn').style.display = 'block';
  document.getElementById('registerBtn').style.display = 'block';
  document.getElementById('demoLoginBtn').style.display = 'block';
  document.getElementById('logoutBtn').style.display = 'none';
  document.getElementById('walletBalance').querySelector('span:last-child').textContent = '₹0';
}

async function updateWalletBalance() {
  if (!currentUser) return;
  try {
    const res = await fetch(`${API_BASE}/user/wallet`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    currentUser.wallet_balance = data.balance;
    document.getElementById('walletBalance').querySelector('span:last-child').textContent = `₹${data.balance}`;
  } catch (err) {
    console.error(err);
  }
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const phone = document.getElementById('loginPhone').value;
  const otp = document.getElementById('loginOtp').value;
  await loginUser(phone, otp);
});

async function loadMatches() {
  try {
    const res = await fetch(`${API_BASE}/matches/live`);
    const data = await res.json();
    renderMatches(data.matches);
  } catch (err) {
    console.error(err);
  }
}

function renderMatches(matches) {
  const container = document.getElementById('matches-container');
  container.innerHTML = matches.map(match => {
    const matchId = match._id || match.external_id;
    return `
      <div class="match-row" data-match-id="${matchId}">
        <div class="match-header">
          <div class="match-name">${match.name}</div>
          <div class="match-actions">
            <button>▶ play</button>
            <button>📶 wifi</button>
          </div>
        </div>
        <div class="odds-grid">
          <div class="odds-cell">
            <div class="back-odds" data-match-id="${matchId}" data-type="back" data-index="0" data-odds="${match.back_odds?.[0] || ''}" onclick="selectOdds(this, '${match.name}')">
              ${match.back_odds?.[0] || '-'}
            </div>
            <div class="lay-odds" data-match-id="${matchId}" data-type="lay" data-index="0" data-odds="${match.lay_odds?.[0] || ''}" onclick="selectOdds(this, '${match.name}')">
              ${match.lay_odds?.[0] || '-'}
            </div>
          </div>
          <div class="odds-cell">
            <div class="${match.back_odds?.[1] ? 'back-odds' : 'dash-odds'}" data-match-id="${matchId}" data-type="back" data-index="1" data-odds="${match.back_odds?.[1] || ''}" onclick="${match.back_odds?.[1] ? 'selectOdds(this, \'' + match.name + '\')' : ''}">
              ${match.back_odds?.[1] || '-'}
            </div>
            <div class="${match.lay_odds?.[1] ? 'lay-odds' : 'dash-odds'}" data-match-id="${matchId}" data-type="lay" data-index="1" data-odds="${match.lay_odds?.[1] || ''}" onclick="${match.lay_odds?.[1] ? 'selectOdds(this, \'' + match.name + '\')' : ''}">
              ${match.lay_odds?.[1] || '-'}
            </div>
          </div>
          <div class="odds-cell">
            <div class="back-odds" data-match-id="${matchId}" data-type="back" data-index="2" data-odds="${match.back_odds?.[2] || ''}" onclick="selectOdds(this, '${match.name}')">
              ${match.back_odds?.[2] || '-'}
            </div>
            <div class="lay-odds" data-match-id="${matchId}" data-type="lay" data-index="2" data-odds="${match.lay_odds?.[2] || ''}" onclick="selectOdds(this, '${match.name}')">
              ${match.lay_odds?.[2] || '-'}
            </div>
          </div>
        </div>
        <div class="match-footer">
          <span>Time: Today</span>
          <span>Min: ${match.min_bet} ↕ Max: ${match.max_bet}</span>
        </div>
      </div>
    `;
  }).join('');
}

function selectOdds(element, matchName) {
  if (!currentUser) {
    alert('Please login first!');
    openLoginModal();
    return;
  }
  const odds = parseFloat(element.dataset.odds);
  if (!odds) return;

  currentBet = {
    match_id: element.dataset.matchId,
    match_name: matchName,
    bet_type: element.dataset.type,
    selection: `Odds ${parseInt(element.dataset.index) + 1}`,
    odds: odds
  };

  // Update bet slip modal
  document.getElementById('betMatchName').textContent = matchName;
  document.getElementById('betType').textContent = element.dataset.type === 'back' ? 'BACK' : 'LAY';
  document.getElementById('betSelection').textContent = currentBet.selection;
  document.getElementById('betOdds').textContent = odds;
  document.getElementById('betStake').value = 100;
  updatePotentialWin();
  openBetSlipModal();
}

function updatePotentialWin() {
  const stake = parseFloat(document.getElementById('betStake').value) || 0;
  const odds = currentBet?.odds || 0;
  const potentialWin = (stake * odds).toFixed(2);
  document.getElementById('potentialWin').textContent = potentialWin;
}

document.getElementById('betStake').addEventListener('input', updatePotentialWin);

async function placeBet() {
  if (!currentUser || !currentBet) return;
  const stake = parseFloat(document.getElementById('betStake').value);
  
  if (!stake || stake < 100) {
    alert('Minimum stake is ₹100');
    return;
  }
  if (stake > currentUser.wallet_balance) {
    alert('Insufficient wallet balance! Please deposit first.');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/bets/place`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        match_id: currentBet.match_id,
        bet_type: currentBet.bet_type,
        selection: currentBet.selection,
        odds: currentBet.odds,
        stake: stake
      })
    });

    const data = await res.json();
    if (data.bet) {
      alert('Bet placed successfully!');
      updateWalletBalance();
      closeBetSlipModal();
      currentBet = null;
    }
  } catch (err) {
    console.error(err);
    alert('Error placing bet');
  }
}

socket.on('matches_updated', (matches) => {
  renderMatches(matches);
});

// Listen for wallet updates
function setupWalletListener() {
  if (currentUser) {
    socket.on(`wallet_updated_${currentUser._id}`, (data) => {
      currentUser.wallet_balance = data.balance;
      document.getElementById('walletBalance').querySelector('span:last-child').textContent = `₹${data.balance}`;
      alert('Wallet updated! Your deposit has been approved!');
    });
  }
}

// Check if user is already logged in
window.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.user) {
        currentUser = data.user;
        updateUIForLoggedInUser();
        setupWalletListener();
      }
    } catch (err) {
      console.error(err);
    }
  }
  loadMatches();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 1024) {
    closeResponsivePanels();
  }
});
