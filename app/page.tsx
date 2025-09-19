'use client';

import { useState, useEffect, useCallback } from 'react';

// 游戏元素类型
type CellType = 'empty' | 'wall' | 'box' | 'target' | 'player' | 'boxOnTarget' | 'playerOnTarget';

// 位置类型
interface Position {
  x: number;
  y: number;
}

// 游戏关卡数据 - 重新设计，确保每关都考虑推动方向限制
const levels = [
  // 第1关 - 入门：简单向下推
  [
    ['wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'empty', 'player', 'empty', 'wall'],
    ['wall', 'empty', 'box', 'empty', 'wall'],
    ['wall', 'empty', 'target', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第2关 - 基础：向右推
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'player', 'box', 'empty', 'target', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第3关 - 双箱L型推动
  [
    ['wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'empty', 'empty', 'wall'],
    ['wall', 'target', 'box', 'empty', 'wall'],
    ['wall', 'empty', 'box', 'empty', 'wall'],
    ['wall', 'empty', 'player', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第4关 - 三箱线性推动
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'target', 'target', 'empty', 'empty', 'wall'],
    ['wall', 'box', 'box', 'box', 'empty', 'empty', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第5关 - 四箱方形
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'target', 'target', 'target', 'wall'],
    ['wall', 'box', 'box', 'box', 'box', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第6关 - 绕路推箱
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'empty', 'wall', 'box', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第7关 - 四箱排列
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'target', 'target', 'target', 'wall'],
    ['wall', 'box', 'box', 'box', 'box', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第8关 - 复杂推动
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'target', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'box', 'box', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第9关 - 精确推动
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'empty', 'target', 'empty', 'target', 'wall'],
    ['wall', 'box', 'empty', 'box', 'empty', 'box', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ],
  
  // 第10关 - 终极挑战
  [
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
    ['wall', 'target', 'target', 'target', 'target', 'target', 'empty', 'wall'],
    ['wall', 'box', 'box', 'box', 'box', 'box', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'player', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
    ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
  ]
];

export default function SokobanGame() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [board, setBoard] = useState<CellType[][]>([]);
  const [playerPosition, setPlayerPosition] = useState<Position>({ x: 0, y: 0 });
  const [moves, setMoves] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  // 初始化游戏板
  const initializeBoard = useCallback((levelIndex: number) => {
    const level = levels[levelIndex];
    const newBoard: CellType[][] = [];
    let playerPos: Position = { x: 0, y: 0 };

    for (let y = 0; y < level.length; y++) {
      const row: CellType[] = [];
      for (let x = 0; x < level[y].length; x++) {
        const cell = level[y][x] as CellType;
        if (cell === 'player') {
          row.push('empty');
          playerPos = { x, y };
        } else if (cell === 'playerOnTarget') {
          row.push('target');
          playerPos = { x, y };
        } else {
          row.push(cell);
        }
      }
      newBoard.push(row);
    }

    setBoard(newBoard);
    setPlayerPosition(playerPos);
    setMoves(0);
    setIsCompleted(false);
  }, []);

  // 检查是否获胜
  const checkWin = useCallback((board: CellType[][]) => {
    for (let y = 0; y < board.length; y++) {
      for (let x = 0; x < board[y].length; x++) {
        if (board[y][x] === 'target') {
          return false; // 还有空的目标位置
        }
      }
    }
    return true; // 所有目标位置都被箱子覆盖
  }, []);

  // 移动玩家
  const movePlayer = useCallback((dx: number, dy: number) => {
    if (isCompleted) return;

    const newX = playerPosition.x + dx;
    const newY = playerPosition.y + dy;

    // 检查边界
    if (newY < 0 || newY >= board.length || newX < 0 || newX >= board[0].length) {
      return;
    }

    const targetCell = board[newY][newX];

    // 撞墙
    if (targetCell === 'wall') {
      return;
    }

    // 移动到空地或目标位置
    if (targetCell === 'empty' || targetCell === 'target') {
      setPlayerPosition({ x: newX, y: newY });
      setMoves(prev => prev + 1);
      return;
    }

    // 推箱子
    if (targetCell === 'box' || targetCell === 'boxOnTarget') {
      const boxNewX = newX + dx;
      const boxNewY = newY + dy;

      // 检查箱子新位置的边界
      if (boxNewY < 0 || boxNewY >= board.length || boxNewX < 0 || boxNewX >= board[0].length) {
        return;
      }

      const boxTargetCell = board[boxNewY][boxNewX];

      // 箱子不能推到墙上或其他箱子上
      if (boxTargetCell === 'wall' || boxTargetCell === 'box' || boxTargetCell === 'boxOnTarget') {
        return;
      }

      // 执行推箱子动作
      const newBoard = board.map(row => [...row]);

      // 移除当前位置的箱子
      if (targetCell === 'box') {
        newBoard[newY][newX] = 'empty';
      } else { // boxOnTarget
        newBoard[newY][newX] = 'target';
      }

      // 在新位置放置箱子
      if (boxTargetCell === 'empty') {
        newBoard[boxNewY][boxNewX] = 'box';
      } else { // target
        newBoard[boxNewY][boxNewX] = 'boxOnTarget';
      }

      setBoard(newBoard);
      setPlayerPosition({ x: newX, y: newY });
      setMoves(prev => prev + 1);

      // 检查是否获胜
      if (checkWin(newBoard)) {
        setIsCompleted(true);
        if (currentLevel === levels.length - 1) {
          setGameWon(true);
        }
      }
    }
  }, [playerPosition, board, isCompleted, checkWin, currentLevel]);

  // 键盘事件处理
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer(0, -1);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer(1, 0);
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          initializeBoard(currentLevel);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [movePlayer, currentLevel, initializeBoard]);

  // 初始化游戏
  useEffect(() => {
    initializeBoard(currentLevel);
  }, [currentLevel, initializeBoard]);

  // 下一关
  const nextLevel = () => {
    if (currentLevel < levels.length - 1) {
      setCurrentLevel(prev => prev + 1);
    }
  };

  // 上一关
  const prevLevel = () => {
    if (currentLevel > 0) {
      setCurrentLevel(prev => prev - 1);
    }
  };

  // 重置当前关卡
  const resetLevel = () => {
    initializeBoard(currentLevel);
  };

  // 渲染单元格
  const renderCell = (cell: CellType, x: number, y: number) => {
    const isPlayer = playerPosition.x === x && playerPosition.y === y;
    const baseClasses = "game-cell w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-lg sm:text-xl transition-all duration-200";
    
    let cellContent = '';
    let cellClasses = baseClasses;

    if (isPlayer) {
      if (cell === 'target') {
        cellContent = '🧑';
        cellClasses += ' bg-yellow-300 border-2 border-yellow-600 rounded shadow-lg';
      } else {
        cellContent = '🧑';
        cellClasses += ' bg-blue-100 rounded shadow-lg';
      }
    } else {
      switch (cell) {
        case 'wall':
          cellContent = '';
          cellClasses += ' bg-gray-800 border border-gray-700 shadow-inner';
          break;
        case 'box':
          cellContent = '📦';
          cellClasses += ' bg-amber-100 hover:bg-amber-200 rounded border-2 border-amber-400 shadow-md hover:shadow-lg cursor-pointer';
          break;
        case 'boxOnTarget':
          cellContent = '📦';
          cellClasses += ' bg-green-300 border-2 border-green-600 rounded shadow-md victory-animation';
          break;
        case 'target':
          cellContent = '🎯';
          cellClasses += ' bg-yellow-200 border-2 border-yellow-500 rounded shadow-sm';
          break;
        case 'empty':
          cellContent = '';
          cellClasses += ' bg-gray-100 hover:bg-gray-200';
          break;
      }
    }

    return (
      <div key={`${x}-${y}`} className={cellClasses}>
        {cellContent}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-4xl w-full">
        {/* 标题 */}
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
            推箱子游戏 🎮
          </h1>
          <p className="text-gray-600">
            用方向键或WASD移动，将所有箱子推到目标位置！
          </p>
        </div>

        {/* 游戏信息 */}
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
          <div className="flex gap-4">
            <div className="bg-blue-100 px-4 py-2 rounded-lg">
              <span className="text-blue-800 font-semibold">关卡: {currentLevel + 1}/{levels.length}</span>
            </div>
            <div className="bg-green-100 px-4 py-2 rounded-lg">
              <span className="text-green-800 font-semibold">步数: {moves}</span>
            </div>
          </div>
          
          {/* 控制按钮 */}
          <div className="flex gap-2">
            <button
              onClick={prevLevel}
              disabled={currentLevel === 0}
              className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              ⬅️ 上一关
            </button>
            <button
              onClick={resetLevel}
              className="px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              🔄 重置
            </button>
            <button
              onClick={nextLevel}
              disabled={currentLevel === levels.length - 1}
              className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              下一关 ➡️
            </button>
          </div>
        </div>

        {/* 游戏板 */}
        <div className="flex justify-center mb-6">
          <div className="inline-block bg-gray-200 p-4 rounded-xl shadow-inner game-board">
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${board[0]?.length || 0}, 1fr)` }}>
              {board.map((row, y) =>
                row.map((cell, x) => renderCell(cell, x, y))
              )}
            </div>
          </div>
        </div>

        {/* 获胜提示 */}
        {isCompleted && (
          <div className="text-center mb-6">
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
              <div className="text-xl font-bold mb-2">🎉 恭喜过关！</div>
              <div>用了 {moves} 步完成关卡 {currentLevel + 1}</div>
              {currentLevel < levels.length - 1 && (
                <button
                  onClick={nextLevel}
                  className="mt-3 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
                >
                  继续下一关 🚀
                </button>
              )}
            </div>
          </div>
        )}

        {/* 游戏全部通关 */}
        {gameWon && (
          <div className="text-center mb-6">
            <div className="bg-purple-100 border border-purple-400 text-purple-700 px-6 py-4 rounded-lg">
              <div className="text-2xl font-bold mb-2">🏆 游戏通关！</div>
              <div>你已经完成了所有 {levels.length} 个关卡！</div>
              <div className="text-sm mt-2">总步数统计功能可以在后续版本中添加</div>
            </div>
          </div>
        )}

        {/* 操作说明 */}
        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">操作方法:</h3>
              <ul className="space-y-1">
                <li>⬆️⬇️⬅️➡️ 方向键移动</li>
                <li>WASD 键移动</li>
                <li>R 键重置关卡</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">游戏元素:</h3>
              <ul className="space-y-1">
                <li>🧑 玩家 📦 箱子 🎯 目标</li>
                <li>⬛ 墙壁 ⬜ 空地</li>
                <li>📦+🎯 箱子在目标上</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
