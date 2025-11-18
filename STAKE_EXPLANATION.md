# 🎮 STAKE Explanation - Arcade Tournament System

## What is STAKE?

**Stake** = The number of **Diamonds** a player must pay to enter a **Diamond Tournament**.

Think of it like an **entry fee** in diamonds that players bet to compete for a prize pool.

---

## 📍 Where STAKE is Used

### 1. **Tournament Model** (`src/models/Tournament.js`)
```javascript
stake: {
  type: Number,
  default: 0  // Diamonds required for entry
}
```

### 2. **Match Model** (`src/models/Match.js`)
```javascript
stake: {
  type: Number,
  default: 0  // Entry fee for the match
}
```

### 3. **Tournament Controller** (`src/controllers/tournamentController.js`)
- Creating tournaments
- Joining tournaments
- Calculating prize pools
- Deducting diamonds from users

---

## 🔄 How STAKE Works in the Flow

### **Scenario: Player wants to join a Diamond Tournament**

#### Step 1: Player Creates/Joins Tournament
```
Player chooses: Diamond Entry Tournament
Stake Options: 1💎, 5💎, 10💎, 25💎, 50💎
Player selects: 10💎 stake
```

#### Step 2: System Validates
```javascript
// Check 1: Does user have enough diamonds?
if (user.diamonds < stake) {
  return "Insufficient diamonds"
}

// Check 2: Is stake within game limits?
if (stake < game.minStake || stake > game.maxStake) {
  return "Invalid stake amount"
}
```

#### Step 3: Deduct Diamonds
```javascript
// Before: User has 100💎
user.diamonds -= 10;  // Deduct stake
// After: User has 90💎
```

#### Step 4: Calculate Prize Pool
```javascript
// Example: 4 players, each stakes 10💎
Total Stake = 10 + 10 + 10 + 10 = 40💎
Game Multiplier = 6x
Total Prize Pool = 40 × 6 = 240💎

// Prize Distribution:
1st Place: 240 × 0.5 = 120💎 (50%)
2nd Place: 240 × 0.3 = 72💎  (30%)
3rd Place: 240 × 0.15 = 36💎 (15%)
4th Place: 240 × 0.05 = 12💎 (5%)
```

#### Step 5: Tournament Completes
- Players submit scores
- Winners receive rewards from prize pool
- Transaction records created

---

## 💎 Stake vs Free Tournaments

### **Free Tournament** (`type: "free"`)
- **Stake**: `0` diamonds
- **Prize Pool**: `0` diamonds
- **Entry Cost**: FREE
- **Rewards**: None (just for fun/ranking)

### **Diamond Tournament** (`type: "diamond"`)
- **Stake**: `1, 5, 10, 25, or 50` diamonds
- **Prize Pool**: `stake × multiplier × number_of_players`
- **Entry Cost**: Stake amount in diamonds
- **Rewards**: Distributed based on rank

---

## 📊 Example Flow Diagram

```
┌─────────────────────────────────────┐
│  Player wants to join tournament   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Select Stake: 10💎                 │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Check: User has 100💎               │
│  Check: Stake 10💎 is valid          │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Deduct 10💎 from user               │
│  User balance: 100💎 → 90💎          │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Add user to tournament              │
│  Tournament stake: 10💎              │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  When 4 players join:               │
│  Total stake: 40💎                   │
│  Prize pool: 40 × 6 = 240💎          │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Tournament completes                │
│  Winner gets 120💎 (1st place)        │
│  Others get rewards based on rank    │
└─────────────────────────────────────┘
```

---

## 🔑 Key Points

1. **Stake = Entry Fee**: Amount of diamonds player pays to join
2. **Only for Diamond Tournaments**: Free tournaments have stake = 0
3. **Validated Before Entry**: System checks if user has enough diamonds
4. **Creates Prize Pool**: All stakes combined × multiplier = prize pool
5. **Deducted Immediately**: Diamonds removed when player joins
6. **Tracked in Transactions**: All stake payments are logged

---

## 💻 Code Locations

### Where Stake is Used:

1. **`src/models/Tournament.js`** (Line 14-17)
   - Defines stake field in schema

2. **`src/controllers/tournamentController.js`**
   - **Line 11**: Receives stake from request
   - **Line 25**: Validates stake amount
   - **Line 34**: Checks user has enough diamonds
   - **Line 43**: Calculates prize pool from stake
   - **Line 55**: Saves stake to tournament
   - **Line 69**: Deducts stake from user
   - **Line 141**: Checks stake when joining
   - **Line 150**: Deducts stake when joining

3. **`src/models/Match.js`** (Line 32-35)
   - Stores stake for match records

---

## 🎯 Real-World Example

**Player A creates tournament:**
- Game: Infinite Loop
- Type: Diamond
- Stake: 10💎

**3 other players join:**
- Each pays 10💎 stake
- Total collected: 40💎

**Prize pool calculation:**
- Game multiplier: 6x
- Total prize: 40 × 6 = 240💎

**After tournament:**
- 1st place: Gets 120💎 (profit: +110💎)
- 2nd place: Gets 72💎 (profit: +62💎)
- 3rd place: Gets 36💎 (profit: +26💎)
- 4th place: Gets 12💎 (profit: +2💎)

---

## ✅ Summary

**Stake** is the **entry fee in diamonds** that:
- Players pay to join diamond tournaments
- Creates the prize pool when combined with other players' stakes
- Is validated before allowing entry
- Is deducted immediately from user's diamond balance
- Determines the potential rewards players can win

