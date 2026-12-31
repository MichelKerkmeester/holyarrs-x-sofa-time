---
description: "Read the health of the HolyArrs server. Changes nothing and runs no repair."
argument-hint: "[--server <name>]"
allowed-tools: Bash, Read
version: 0.2.0.0
---

# /holyarrs:doctor

Read the health of the server. Changes nothing and runs no repair.

---

## 1. PURPOSE

One read shows whether the server is healthy and what needs a look. This command only reads.

---

## 2. CONTRACT

**Inputs:** `$ARGUMENTS`, optional `--server <name>`.
**Outputs:** the printed tables of three read commands. Changes nothing.

---

## 3. ARGUMENT ROUTING

```
$ARGUMENTS
    │
    ├─► Empty
    │   └─► Run all three reads on the default server
    │
    └─► --server <name>
        └─► Run all three reads on that server
```

---

## 4. INSTRUCTIONS

Every path counts from the root of the repository. Get there with `cd "$(git rev-parse --show-toplevel)"`. Build the program once as `SKILL.md` says. Run it as `fork/holyarrs-cli/dist/holyarrs-cli <command>`.

### Step 1: Who the key is

```
fork/holyarrs-cli/dist/holyarrs-cli status
```

### Step 2: The health checks

```
fork/holyarrs-cli/dist/holyarrs-cli health
```

### Step 3: The servers

```
fork/holyarrs-cli/dist/holyarrs-cli server list
```

### Step 4: Report

Report what the three commands printed. Name one repair per failure, and run none of them. A repair that changes something needs the plan and the yes of the person, and does not belong to this command.

---

## 5. FAILURE RECOVERY

| Failure | Recovery |
|---------|----------|
| A health check warns | Name the check and one repair. Run no repair |
| Exit 3, key refused | Tell the person to check the key in My account |
| Exit 4, not allowed | The key needs the manage_library right for the health checks. Say so and stop |
| Exit 8, server not reached | Say so and stop |
| No server set up | Tell the person to run `server add` in a terminal of their own |

---

## 6. EXAMPLES

```
/holyarrs:doctor
/holyarrs:doctor --server demo
```
