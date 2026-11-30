export const templates = [
  {
    title: '二叉树前序、中序与后序遍历',
    description: '用空节点作为递归出口，根据遍历类型改变访问根节点的时机。',
    code: `#include <vector>

struct TreeNode {
    int value;
    TreeNode* left;
    TreeNode* right;
};

enum class Order { Pre, In, Post };

void traverse(const TreeNode* node, Order order, std::vector<int>& out) {
    if (node == nullptr) return;
    if (order == Order::Pre) out.push_back(node->value);
    traverse(node->left, order, out);
    if (order == Order::In) out.push_back(node->value);
    traverse(node->right, order, out);
    if (order == Order::Post) out.push_back(node->value);
}`,
  },
  {
    title: '哈夫曼小根堆与 WPL',
    description: '每次合并两个最小权值。合并代价之和等于 WPL，单节点树 WPL 为 0。',
    code: `#include <functional>
#include <queue>
#include <vector>

long long huffmanWpl(const std::vector<long long>& weights) {
    std::priority_queue<long long, std::vector<long long>,
                        std::greater<long long>> pq;
    for (long long w : weights) pq.push(w);

    long long wpl = 0;
    while (pq.size() > 1) {
        long long a = pq.top();
        pq.pop();
        long long b = pq.top();
        pq.pop();
        wpl += a + b;
        pq.push(a + b);
    }
    return wpl;
}`,
  },
  {
    title: 'BFS 求最短步数与 DFS 标记可达点',
    description: '图的节点编号从 0 开始，边的代价都为 1。DFS 的 seen 在调用前初始化为 false。',
    code: `#include <queue>
#include <vector>

using Graph = std::vector<std::vector<int>>;

std::vector<int> bfs(const Graph& graph, int start) {
    std::vector<int> dist(graph.size(), -1);
    std::queue<int> q;
    dist[start] = 0;
    q.push(start);

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : graph[u]) {
            if (dist[v] != -1) continue;
            dist[v] = dist[u] + 1;
            q.push(v);
        }
    }
    return dist;
}

void dfs(const Graph& graph, int u, std::vector<bool>& seen) {
    seen[u] = true;
    for (int v : graph[u]) {
        if (!seen[v]) dfs(graph, v, seen);
    }
}`,
  },
  {
    title: '类的封装、继承与虚函数',
    description: '构造函数初始化私有成员。通过基类引用调用虚函数时，按实际对象类型分派。',
    code: `class Animal {
private:
    int age;

public:
    explicit Animal(int a) : age(a) {}
    int getAge() const { return age; }
    void birthday() { ++age; }
    virtual const char* speak() const { return "Animal"; }
    const char* type() const { return "Animal"; }
    virtual ~Animal() = default;
};

class Dog : public Animal {
public:
    explicit Dog(int a) : Animal(a) {}
    const char* speak() const override { return "Dog"; }
    const char* type() const { return "Dog"; }
    ~Dog() override = default;
};

void dispatchExample() {
    Dog dog(3);
    dog.birthday();
    const Animal& ref = dog;
    ref.speak(); // Dog
    ref.type();  // Animal
}`,
  },
  {
    title: '栈匹配括号',
    description: '输入只含半角括号。遇到右括号先判空，扫描结束后也要检查是否有左括号残留。',
    code: `#include <stack>
#include <string>

bool balanced(const std::string& s) {
    std::stack<char> stk;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            stk.push(c);
        } else {
            char expected = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (stk.empty() || stk.top() != expected) return false;
            stk.pop();
        }
    }
    return stk.empty();
}`,
  },
  {
    title: '循环队列',
    description: 'head 指向队首，tail 指向下次写入槽位，size 明确区分空和满。',
    code: `class CircularQueue {
    static constexpr int N = 4;
    int data[N]{};
    int head = 0, tail = 0, size = 0;

public:
    bool push(int value) {
        if (size == N) return false;
        data[tail] = value;
        tail = (tail + 1) % N;
        ++size;
        return true;
    }

    bool pop(int& value) {
        if (size == 0) return false;
        value = data[head];
        head = (head + 1) % N;
        --size;
        return true;
    }
};`,
  },
  {
    title: '0/1 背包与完全背包',
    description: '每个物品用 (重量, 价值) 表示，重量为正。dp[j] 表示总重量不超过 j 时的最大价值。',
    code: `#include <algorithm>
#include <utility>
#include <vector>

using Items = std::vector<std::pair<int, int>>;

long long knapsack01(const Items& items, int capacity) {
    std::vector<long long> dp(capacity + 1, 0);
    for (const auto& item : items) {
        int w = item.first, v = item.second;
        for (int j = capacity; j >= w; --j)
            dp[j] = std::max(dp[j], dp[j - w] + v);
    }
    return dp[capacity];
}

long long knapsackComplete(const Items& items, int capacity) {
    std::vector<long long> dp(capacity + 1, 0);
    for (const auto& item : items) {
        int w = item.first, v = item.second;
        for (int j = w; j <= capacity; ++j)
            dp[j] = std::max(dp[j], dp[j - w] + v);
    }
    return dp[capacity];
}`,
  },
  {
    title: '带障碍的网格路径 DP',
    description: '每步只可向右或向下。按行转移，障碍的路径数为 0，题目要求取模时在加法后处理。',
    code: `#include <vector>

long long countPaths(const std::vector<std::vector<bool>>& blocked) {
    if (blocked.empty() || blocked.front().empty()) return 0;
    int rows = int(blocked.size()), cols = int(blocked[0].size());
    std::vector<std::vector<long long>> dp(rows, std::vector<long long>(cols));
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) {
            if (blocked[r][c]) continue;
            if (r == 0 && c == 0) {
                dp[r][c] = 1;
            } else {
                dp[r][c] = (r ? dp[r - 1][c] : 0)
                         + (c ? dp[r][c - 1] : 0);
            }
        }
    }
    return dp.back().back();
}`,
  },
];
