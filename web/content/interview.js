// Interview fundamentals. Each row: topic | question | right answer | three wrong | why
const ROWS = `
DBMS|Which normal form removes partial dependency on part of a composite key?|2NF|1NF|3NF|BCNF|2NF needs every non-key column to depend on the whole key.
DBMS|Which normal form removes transitive dependencies?|3NF|1NF|2NF|4NF|Non-key columns must not depend on other non-key columns.
DBMS|Which join keeps every row of the left table?|LEFT JOIN|INNER JOIN|CROSS JOIN|RIGHT JOIN|Unmatched left rows get NULLs on the right.
DBMS|Which clause filters groups after GROUP BY?|HAVING|WHERE|ORDER BY|LIMIT|WHERE filters rows before grouping.
DBMS|A transaction reads data another has not yet committed. This is a?|Dirty read|Phantom read|Lost update|Deadlock|The other transaction may still roll back.
DBMS|The same query returns new rows within one transaction. This is a?|Phantom read|Dirty read|Write skew|Checkpoint|New rows matching the condition appeared.
DBMS|What does the D in ACID stand for?|Durability|Distribution|Dependency|Determinism|Committed data survives a crash.
DBMS|Which structure do most database indexes use?|B+ tree|Binary heap|Linked list|Trie|Wide nodes mean few disk reads, and leaves support range scans.
DBMS|Which index is best for exact-match lookups only?|Hash index|B+ tree|Bitmap on a unique column|No index|Hashing is O(1) but cannot do ranges.
DBMS|What does a foreign key enforce?|Referential integrity|Uniqueness|Faster inserts|Encryption|The referenced row must exist.
DBMS|A downside of adding many indexes?|Slower writes|Slower reads|Lost data|Weaker consistency|Every write must update each index.
DBMS|Which command removes all rows fast and keeps the table?|TRUNCATE|DROP|DELETE with a WHERE|ALTER|DROP removes the table itself.
DBMS|Write-ahead logging exists mainly for?|Crash recovery|Faster joins|Access control|Compression|The log is written before the data pages.
DBMS|Optimistic locking usually relies on?|A version column|A table lock|A global mutex|A foreign key|The update fails if the version changed.
DBMS|The N+1 query problem is fixed by?|Fetching related rows in one query|A bigger server|More indexes on N|Longer timeouts|Use a join or an IN list.
Operating systems|Which is NOT one of the four deadlock conditions?|Preemption|Mutual exclusion|Hold and wait|Circular wait|Deadlock needs NO preemption.
Operating systems|Threads of one process share?|The heap|Their stacks|Their registers|Their program counters|Each thread has its own stack and registers.
Operating systems|What is thrashing?|Constant paging with little progress|A CPU overheating|Too many open files|A full disk|The working sets do not fit in memory.
Operating systems|A mutex differs from a counting semaphore because it?|Has an owner and one holder|Allows N holders|Never blocks|Works only across machines|Only the locker should unlock it.
Operating systems|Round-robin scheduling is defined by?|A fixed time slice|Shortest burst first|Fixed priority|Arrival order with no preemption|Each process gets a quantum in turn.
Operating systems|Virtual memory lets a program?|Use more address space than physical RAM|Run without a CPU|Share registers|Skip the kernel|Pages live on disk until needed.
Operating systems|A context switch saves?|Registers and program counter|The whole heap|All open files to disk|The page cache|So the task can resume exactly where it was.
Operating systems|Two threads do count++ without a lock. The bug is a?|Race condition|Deadlock|Memory leak|Stack overflow|Read, add and write can interleave.
Operating systems|Which is fastest to access?|CPU register|L1 cache|RAM|SSD|Registers sit inside the CPU.
Operating systems|A zombie process is one that?|Finished but was not reaped by its parent|Loops forever|Has no memory left|Runs with no CPU time|Only its exit status remains.
Operating systems|Priority inversion is solved by?|Priority inheritance|More RAM|Longer time slices|Spinlocks|The lock holder temporarily gets the higher priority.
Networking|How many packets set up a TCP connection?|3|2|4|1|SYN, SYN-ACK, ACK.
Networking|Which protocol does not guarantee delivery?|UDP|TCP|HTTP/1.1 over TCP|FTP|UDP sends and forgets.
Networking|DNS turns a?|Domain name into an IP address|IP into a MAC address|URL into HTML|Port into a process|It is the internet's phone book.
Networking|Which maps an IP address to a MAC address?|ARP|DNS|DHCP|NAT|It works inside the local network.
Networking|Which gives a device its IP automatically?|DHCP|DNS|ARP|ICMP|It leases addresses.
Networking|HTTP status 401 means?|Not authenticated|Forbidden|Not found|Server error|403 is authenticated but not allowed.
Networking|HTTP status 429 means?|Too many requests|Gateway timeout|Moved permanently|Conflict|The client is being rate limited.
Networking|HTTP status 502 means?|Bad gateway|Bad request|Not implemented|Unauthorised|A proxy got a bad reply from upstream.
Networking|Which HTTP method is not idempotent?|POST|GET|PUT|DELETE|Repeating a POST may create duplicates.
Networking|What does TLS provide?|Encryption and server identity|Faster DNS|Load balancing|Compression only|HTTPS is HTTP over TLS.
Networking|HTTP/2 mainly improves on HTTP/1.1 by?|Multiplexing requests on one connection|Removing TCP|Removing headers|Using UDP|HTTP/3 is the one that moves to UDP.
Networking|CORS is enforced by?|The browser|The DNS server|The database|The router|The server only sends headers.
OOP|Hiding internal data behind methods is?|Encapsulation|Inheritance|Polymorphism|Recursion|Callers depend on the interface, not the fields.
OOP|The same method call behaving differently per object type is?|Polymorphism|Encapsulation|Composition|Overflow|Also called dynamic dispatch.
OOP|The S in SOLID stands for?|Single responsibility|Static typing|Shared state|Simple inheritance|A class should have one reason to change.
OOP|"Open for extension, closed for modification" is the?|Open/closed principle|Liskov principle|Interface segregation|Dependency inversion|Add new code instead of editing working code.
OOP|A subclass that breaks its parent's contract violates?|Liskov substitution|Single responsibility|Encapsulation only|DRY|It must be usable wherever the parent is.
OOP|Which pattern ensures only one instance exists?|Singleton|Factory|Observer|Adapter|Use it sparingly: it is global state.
OOP|Which pattern notifies many subscribers of a change?|Observer|Strategy|Builder|Proxy|Publish and subscribe.
OOP|Which pattern swaps algorithms behind one interface?|Strategy|Singleton|Facade|Iterator|The caller picks the behaviour at run time.
OOP|Which pattern makes an incompatible interface fit?|Adapter|Decorator|Observer|Prototype|It translates one interface to another.
OOP|Which pattern adds behaviour by wrapping an object?|Decorator|Adapter|Factory|Mediator|Same interface, extra behaviour.
System design|CAP: during a network partition you must choose between?|Consistency and availability|Cost and speed|Latency and storage|Reads and writes|Partitions happen, so the choice is C or A.
System design|Which gives users a consistent server without shared sessions?|Sticky sessions|Random routing|A CDN|DNS caching|It works, but hurts balancing and failover.
System design|A write-through cache?|Writes to cache and database together|Writes to the database later|Never writes the cache|Deletes the database|Reads are fresh; writes cost more.
System design|A write-back cache risks?|Losing data if the cache dies|Stale DNS|Slow reads|Duplicate keys|Data reaches the database later.
System design|What does a reverse proxy sit in front of?|Servers|Clients|The DNS root|Disks|A forward proxy sits in front of clients.
System design|Which finds "probably seen" items in very little memory?|Bloom filter|Hash set|B+ tree|Skip list|False positives are possible, false negatives are not.
System design|A dead-letter queue holds?|Messages that keep failing|Deleted users|Old logs|Cached pages|So one bad message does not block the rest.
System design|Which keeps a database and a queue in step without two-phase commit?|Outbox pattern|Sticky sessions|Read replicas|A CDN|Write the event in the same transaction, publish it after.
System design|A saga handles a failed distributed transaction by?|Running compensating actions|Locking every service|Restarting the database|Ignoring it|Each step has an undo.
System design|Which ID scheme is roughly time-ordered across many servers?|Snowflake IDs|Random UUIDv4|Per-server counters|Email hashes|Timestamp, machine and sequence bits.
System design|Eventual consistency means replicas?|Converge if writes stop|Are always identical|Never agree|Reject reads|Short staleness is accepted.
System design|Which algorithm do many clusters use to agree on a leader?|Raft|Dijkstra|Kruskal|Quicksort|A majority must vote.
System design|Vertical scaling means?|A bigger machine|More machines|More regions|Splitting tables|It has a hard ceiling.
System design|p99 latency of 800 ms means?|1% of requests are slower than 800 ms|The average is 800 ms|99% take exactly 800 ms|The maximum is 800 ms|Percentiles show the slow tail.
System design|Backpressure means?|Slowing producers when consumers fall behind|Adding disks|Caching errors|Retrying faster|Otherwise queues grow without limit.
System design|Blue-green deployment gives you?|Instant switch back to the old version|Zero servers|Smaller databases|Free caching|Two full environments, traffic flips between them.
Security|Passwords should be stored as?|Salted slow hashes|Plain text|Base64|Reversible encryption|Use bcrypt, scrypt or Argon2.
Security|SQL injection is prevented by?|Parameterised queries|Longer passwords|HTTPS|A CDN|Input is never treated as SQL.
Security|XSS happens when?|Untrusted input runs as script in the page|A disk fills up|DNS is slow|A cache expires|Escape output and set a CSP.
Security|CSRF is stopped by?|Anti-CSRF tokens and SameSite cookies|Hashing URLs|Bigger keys|Rate limits alone|Another site cannot supply the token.
Security|A JWT payload is normally?|Readable by anyone|Encrypted|Stored on the server only|Compressed secret data|It is signed, not hidden.
Git|Which creates a new commit that undoes an old one?|git revert|git reset --hard|git rebase|git stash|History stays intact.
Git|Which downloads changes without merging them?|git fetch|git pull|git push|git clone --bare only|pull is fetch plus merge.
DSA|Average time to find a key in a hash table?|O(1)|O(log n)|O(n)|O(n log n)|Worst case is O(n).
DSA|Worst-case time of quicksort?|O(n^2)|O(n log n)|O(n)|O(log n)|A bad pivot every time.
DSA|Which sort is stable and always O(n log n)?|Merge sort|Quicksort|Heap sort|Selection sort|It needs O(n) extra space.
DSA|Which traversal of a BST gives sorted order?|Inorder|Preorder|Postorder|Level order|Left, node, right.
DSA|Building a heap from n items bottom-up costs?|O(n)|O(n log n)|O(log n)|O(n^2)|Most nodes sift only a little.
DSA|Which finds shortest paths with negative edges?|Bellman-Ford|Dijkstra|BFS|Prim|It can also detect negative cycles.
DSA|Which builds a minimum spanning tree?|Kruskal|Dijkstra|Floyd-Warshall|KMP|Take cheapest edges that make no cycle.
DSA|KMP speeds up string search using?|A longest prefix-suffix table|Hashing only|A heap|Sorting|It never moves back in the text.
DSA|Dynamic programming needs overlapping subproblems and?|Optimal substructure|Sorted input|A graph|Random access to disk|The best answer is built from best sub-answers.
DSA|Which structure gives O(log n) range updates and queries?|Segment tree|Array|Stack|Hash map|Lazy propagation handles range updates.
`;

export const INTERVIEW = ROWS.trim().split('\n').map((row, i) => {
  const [topic, q, a, b, c, d, why] = row.split('|');
  return { id: `i${i + 1}`, type: 'pick', topic, q, options: [a, b, c, d], why };
});
