export const reconstructTree = {
  title: '前序 + 中序还原二叉树',
  desc: '结点值互异，且给出的遍历序列来自同一棵树。区间左闭右开。',
  code: `struct TreeNode {
    int value;
    TreeNode *left, *right;
};

TreeNode* build(const vector<int>& pre, const unordered_map<int, int>& pos,
                int& next, int left, int right) {
    if (left == right) return nullptr;
    int root = pre[next++];
    int mid = pos.at(root);
    TreeNode* leftChild = build(pre, pos, next, left, mid);
    TreeNode* rightChild = build(pre, pos, next, mid + 1, right);
    return new TreeNode{root, leftChild, rightChild};
}

TreeNode* reconstruct(const vector<int>& pre, const vector<int>& in) {
    unordered_map<int, int> pos;
    for (int i = 0; i < static_cast<int>(in.size()); ++i) pos[in[i]] = i;
    int next = 0;
    return build(pre, pos, next, 0, static_cast<int>(in.size()));
}`,
};

export const binarySearchTree = {
  title: 'BST 查询与插入',
  desc: '左子树的值更小，右子树的值更大。此模板忽略重复值。',
  code: `struct BSTNode {
    int value;
    BSTNode *left, *right;
};

bool contains(const BSTNode* root, int key) {
    while (root && root->value != key) {
        root = key < root->value ? root->left : root->right;
    }
    return root != nullptr;
}

void insert(BSTNode*& root, int key) {
    if (!root) {
        root = new BSTNode{key, nullptr, nullptr};
    } else if (key < root->value) {
        insert(root->left, key);
    } else if (key > root->value) {
        insert(root->right, key);
    }
}`,
};

export const graphStorage = {
  title: '邻接表与邻接矩阵建图',
  desc: '示例为点编号从 1 开始的无向无权图。按规模选一种存储。',
  code: `vector<vector<int>> makeList(int n, const vector<pair<int, int>>& edges) {
    vector<vector<int>> adj(n + 1);
    for (const auto& edge : edges) {
        adj[edge.first].push_back(edge.second);
        adj[edge.second].push_back(edge.first);
    }
    return adj;
}

vector<vector<bool>> makeMatrix(int n, const vector<pair<int, int>>& edges) {
    vector<vector<bool>> adj(n + 1, vector<bool>(n + 1));
    for (const auto& edge : edges) {
        adj[edge.first][edge.second] = true;
        adj[edge.second][edge.first] = true;
    }
    return adj;
}`,
};

export const graphDfs = {
  title: '图上 DFS 可达性',
  desc: '进入结点就标记。跳过已访问的邻点，找到目标立即返回。',
  code: `bool reachable(const vector<vector<int>>& adj, vector<bool>& seen,
               int u, int target) {
    seen[u] = true;
    if (u == target) return true;
    for (int v : adj[u]) {
        if (!seen[v] && reachable(adj, seen, v, target)) return true;
    }
    return false;
}

// 调用前用 vector<bool> seen(adj.size(), false) 初始化访问标记。`,
};

export const graphBfs = {
  title: '图上 BFS 最短路',
  desc: '适用于无权图。入队时写入距离，避免同一状态重复入队。',
  code: `int shortestDistance(const vector<vector<int>>& adj, int start, int target) {
    vector<int> dist(adj.size(), -1);
    queue<int> pending;
    dist[start] = 0;
    pending.push(start);
    while (!pending.empty()) {
        int u = pending.front();
        pending.pop();
        if (u == target) return dist[u];
        for (int v : adj[u]) {
            if (dist[v] != -1) continue;
            dist[v] = dist[u] + 1;
            pending.push(v);
        }
    }
    return -1;
}`,
};

export const linearProbing = {
  title: '开放定址法（线性探测）',
  desc: '从哈希位置开始，遇到冲突就向后找。此版本支持插入与查询。',
  code: `const int M = 7;
int keys[M];
bool used[M];

int probe(int key) {
    int start = (key % M + M) % M;
    for (int offset = 0; offset < M; ++offset) {
        int i = (start + offset) % M;
        if (!used[i] || keys[i] == key) return i;
    }
    return -1;
}

bool containsKey(int key) {
    int i = probe(key);
    return i != -1 && used[i];
}

bool insertKey(int key) {
    int i = probe(key);
    if (i == -1) return false;
    keys[i] = key;
    used[i] = true;
    return true;
}`,
};

export const separateChaining = {
  title: '链地址法',
  desc: '同一索引的键放在同一个桶里，只在目标桶内查找。',
  code: `const int BUCKET_COUNT = 7;
vector<int> buckets[BUCKET_COUNT];

vector<int>& bucketFor(int key) {
    return buckets[(key % BUCKET_COUNT + BUCKET_COUNT) % BUCKET_COUNT];
}

bool hasKey(int key) {
    const auto& bucket = bucketFor(key);
    return find(bucket.begin(), bucket.end(), key) != bucket.end();
}

void addKey(int key) {
    if (!hasKey(key)) bucketFor(key).push_back(key);
}`,
};

export const lis = {
  title: '最长上升子序列（LIS）',
  desc: 'dp[i] 表示以 a[i] 结尾的最长严格上升子序列长度。',
  code: `int lisLength(const vector<int>& a) {
    int n = static_cast<int>(a.size());
    vector<int> dp(n, 1);
    int best = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j) {
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        }
        best = max(best, dp[i]);
    }
    return best;
}`,
};

export const lcs = {
  title: '最长公共子序列（LCS）',
  desc: 'dp[i][j] 表示两个长度分别为 i 和 j 的前缀的 LCS 长度。',
  code: `int lcsLength(const string& a, const string& b) {
    int n = static_cast<int>(a.size());
    int m = static_cast<int>(b.size());
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[n][m];
}`,
};

export const boundedKnapsack = {
  title: '多重背包',
  desc: '每种物品有件数上限。枚举件数，每次都从处理当前物品前的状态转移。',
  code: `struct BoundedItem {
    int weight;
    long long value;
    int count;
};

long long boundedKnapsack(const vector<BoundedItem>& items, int capacity) {
    vector<long long> dp(capacity + 1, 0);
    for (const auto& item : items) {
        auto prev = dp;
        for (int c = 0; c <= capacity; ++c) {
            int limit = min(item.count, c / item.weight); // 重量为正
            for (int k = 1; k <= limit; ++k) {
                dp[c] = max(dp[c], prev[c - k * item.weight] + k * item.value);
            }
        }
    }
    return dp[capacity];
}`,
};

export const groupKnapsack = {
  title: '分组背包',
  desc: '每组选零件或一件。比较同组物品时，统一读取上一组的状态。',
  code: `struct GroupItem {
    int weight;
    long long value;
};

long long groupKnapsack(const vector<vector<GroupItem>>& groups, int capacity) {
    vector<long long> dp(capacity + 1, 0);
    for (const auto& group : groups) {
        auto prev = dp;
        for (const auto& item : group) {
            for (int c = item.weight; c <= capacity; ++c) {
                dp[c] = max(dp[c], prev[c - item.weight] + item.value);
            }
        }
    }
    return dp[capacity];
}`,
};

export const stableSorting = {
  title: '按分数稳定排序',
  desc: '比较器只比较分数。同分记录保留原输入顺序。',
  code: `struct Record {
    int id;
    int score;
};

void sortByScore(vector<Record>& records) {
    stable_sort(records.begin(), records.end(), [](const Record& a, const Record& b) {
        return a.score > b.score;
    });
}`,
};
